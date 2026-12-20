import { DeserializationError, typeName } from "../models/DeserializationError.js";
import { type IDeserializationContext, NOT_MATCHED, SKIP_REFERENCE } from "../deserialization-strategies/IDeserializationStrategy.js";
import { converters, jsonTypes } from "../core/Metadata.js";
import { initialValues, resolvePropertyName, resolveSettings } from "../core/SettingsResolver.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { DefaultValueHandling } from "../enums/DefaultValueHandling.js";
import { ErrorHandling } from "../enums/ErrorHandling.js";
import type { JsonConverter } from "../models/JsonConverter.js";
import { LogLevels } from "../enums/LogLevels.js";
import { MissingMemberHandling } from "../enums/MissingMemberHandling.js";
import { NullValueHandling } from "../enums/NullValueHandling.js";
import { ReferenceLoopHandling } from "../enums/ReferenceLoopHandling.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { tryDeserializeValue } from "../deserialization-strategies/DeserializationStrategies.js";

type Settings = Partial<SerializationSettings>;

interface IModel {
    fromJSON: (json: object, settings?: Settings) => object;
}

interface IModelConstructor {
    readonly prototype: IModel;
    new (): IModel;
}

interface IModelContext {
    readonly target: object;
    readonly path: string;
    readonly options?: Settings;
    readonly settings: SerializationSettings;
}

interface IField extends IModelContext {
    readonly prop: string;
}

const fieldOf = (context: IModelContext, prop: string): IField => ({
    ...context,
    prop,
    path: context.path === "" ? prop : `${context.path}.${prop}`
});

const resetField = (field: IField, defaults?: object): void => {
    if (defaults && Object.hasOwn(defaults, field.prop)) {
        Reflect.set(field.target, field.prop, Reflect.get(defaults, field.prop));
    }
};

/** The facade supplies its constructor so plain objects never need injected methods. */
export class JsonDataDeserializer {

    // A nested override can call super.fromJSON(), which creates a new deserializer.
    private static readonly overrides = new WeakMap<object, { engine: JsonDataDeserializer; field: IField }>();

    private readonly active = new WeakMap<object, object>();

    private readonly errors: DeserializationError[] = [];

    private pendingReports?: (() => void)[];

    private errorHandling = ErrorHandling.Warning;

    private readonly model: IModelConstructor;

    public constructor (model: IModelConstructor) {
        this.model = model;
    }

    public deserialize<T extends object> (target: T, json: unknown, options?: Settings): T {
        const current = JsonDataDeserializer.overrides.get(target);
        const context = {
            target,
            options,
            settings: resolveSettings(target, options, current?.field.settings.onError),
            path: current?.field.path ?? ""
        };
        // A nested super.fromJSON() participates in the outer call, including its error policy.
        if (current) {
            current.engine.readInput(context, json);
        } else {
            this.errorHandling = context.settings.errorHandling;
            this.errors.length = 0;
            this.readInput(context, json);
            if (this.errors.length > 0) {
                throw new AggregateError(this.errors, `Deserialization failed: ${this.errors.map((error) => error.path).join(", ")}`);
            }
        }
        return target;
    }

    private readInput (context: IModelContext, json: unknown): void {
        if (json === null || Array.isArray(json) || typeof json !== "object") {
            this.report(context, json, new DeserializationError(context.path || "$", "is not an object", ["Object"], json));
        } else {
            this.populate(context, json);
        }
    }

    private populate (context: IModelContext, json: object): void {
        this.active.set(json, context.target);
        try {
            this.readFields(context, json);
        } finally {
            this.active.delete(json);
        }
    }

    private readFields (context: IModelContext, json: object): void {
        const { target, settings } = context;
        const extra = settings.missingMemberHandling === MissingMemberHandling.Error ? new Set(Object.keys(json)) : null;
        const reset = settings.defaultValueHandling === DefaultValueHandling.Populate ||
            settings.defaultValueHandling === DefaultValueHandling.IgnoreAndPopulate;
        const defaults = reset ? initialValues(target) : void 0;
        for (const prop of Object.keys(target)) {
            const name = resolvePropertyName(target, prop, settings);
            extra?.delete(name);
            extra?.delete(prop);
            this.populateField(fieldOf(context, prop), json, { name, defaults });
        }
        extra?.forEach((prop) => {
            const field = fieldOf(context, prop);
            const value: unknown = Reflect.get(json, prop);
            this.report(field, value, new DeserializationError(field.path, "is not a known member", [], value));
        });
    }

    private populateField (field: IField, json: object, source: { name: string; defaults?: object }): void {
        const { target, prop } = field;
        const converter = converters.get(target, prop);
        const types = jsonTypes.get(target, prop);
        if (!converter && !types) {
            return;
        }
        // Copies of model instances use their original property names.
        const key = Object.hasOwn(json, source.name) ? source.name : prop;
        if (Object.hasOwn(json, key)) {
            this.readValue(field, Reflect.get(json, key), { converter, types });
        } else {
            resetField(field, source.defaults);
        }
    }

    private readValue (
        field: IField,
        value: unknown,
        metadata: { converter?: JsonConverter<unknown>; types?: AcceptedTypes[] | (() => AcceptedTypes[]) }
    ): void {
        if (value === null && field.settings.nullValueHandling === NullValueHandling.Ignore) {
            return;
        }
        const { converter, types } = metadata;
        if (converter) {
            this.applyConverter(field, converter, value);
        } else if (types) {
            this.assign(field, typeof types === "function" ? types() : types, value);
        }
    }

    private applyConverter (field: IField, converter: JsonConverter<unknown>, value: unknown): void {
        let converted: unknown;
        try {
            converted = converter.deserialize(value);
        } catch (error) {
            const reason = error instanceof Error ? error.message : "conversion failed";
            this.report(field, value, new DeserializationError(field.path, reason, ["converter"], value));
            return;
        }
        Reflect.set(field.target, field.prop, converted);
    }

    private assign (field: IField, types: AcceptedTypes[], value: unknown): void {
        const failures: DeserializationError[] = [];
        const result = this.convert(field, types, value, failures);
        if (result === NOT_MATCHED) {
            for (const error of failures) {
                this.report(field, value, error);
            }
        } else if (result !== SKIP_REFERENCE) {
            Reflect.set(field.target, field.prop, result);
        }
    }

    // eslint-disable-next-line @typescript-eslint/max-params
    private convert (field: IField, types: AcceptedTypes[], value: unknown, failures: DeserializationError[]): unknown {
        const { path, settings } = field;
        const start = failures.length;
        let message = "is invalid";
        const context: IDeserializationContext = {
            path,
            settings,
            collectErrors: this.errorHandling === ErrorHandling.ThrowAggregate,
            deserializeElement: (index, itemTypes, item) => {
                const element = { ...field, path: `${path}[${String(index)}]` };
                return this.convert(element, itemTypes, item, failures);
            },
            deserializeObject: (child, json) => this.readChild(child, json, field),
            mismatch: (reason) => {
                message = reason;
                return NOT_MATCHED;
            }
        };
        const result = Array.isArray(value) && types.length > 1 ?
            this.matchArrayUnion(types, value, context) :
            tryDeserializeValue(types, value, context);
        // A failed union of arrays is one field mismatch, not a conflict at every candidate's indices.
        if (result !== NOT_MATCHED || (failures.length > start && types.filter(Array.isArray).length > 1)) {
            failures.length = start;
        }
        if (result === NOT_MATCHED && failures.length === start) {
            failures.push(new DeserializationError(path, message, types.map(typeName), value));
        }
        return result;
    }

    // An early element may report nested errors before a later element rejects the whole candidate.
    private matchArrayUnion (types: AcceptedTypes[], value: unknown[], context: IDeserializationContext): unknown {
        for (const type of types) {
            const result = this.matchCandidate(type, value, context);
            if (result !== NOT_MATCHED) {
                return result;
            }
        }
        return NOT_MATCHED;
    }

    private matchCandidate (type: AcceptedTypes, value: unknown[], context: IDeserializationContext): unknown {
        const outer = this.pendingReports;
        const pending: (() => void)[] = [];
        this.pendingReports = pending;
        let result: unknown;
        try {
            result = tryDeserializeValue([type], value, context);
        } finally {
            this.pendingReports = outer;
        }
        if (result !== NOT_MATCHED) {
            pending.forEach((report) => report());
        }
        return result;
    }

    private readChild (target: object, json: object, field: IField): object | typeof SKIP_REFERENCE {
        const ancestor = this.active.get(json);
        if (!ancestor) {
            return this.readObject(target, json, field);
        }
        const policy = field.settings.referenceLoopHandling;
        if (policy === ReferenceLoopHandling.Serialize && Object.prototype.isPrototypeOf.call(Reflect.getPrototypeOf(target), ancestor)) {
            return ancestor;
        }
        if (policy !== ReferenceLoopHandling.Ignore) {
            const error = new DeserializationError(field.path, "is a circular reference", [target.constructor.name], json);
            this.report(field, json, error);
        }
        return SKIP_REFERENCE;
    }

    private readObject<T extends object> (target: T, json: object, field: IField): T {
        if (!(target instanceof this.model) || target.fromJSON === this.model.prototype.fromJSON) {
            const settings = resolveSettings(target, field.options, field.settings.onError);
            this.populate({ target, path: field.path, options: field.options, settings }, json);
            return target;
        }

        const { overrides } = JsonDataDeserializer;
        overrides.set(target, { engine: this, field });
        try {
            return target.fromJSON(json, field.options) as T;
        } finally {
            overrides.delete(target);
        }
    }

    private report (context: IModelContext, value: unknown, error: DeserializationError): void {
        const { onError, logLevel } = context.settings;
        if (this.errorHandling === ErrorHandling.Ignore) {
            return;
        }
        if (this.pendingReports) {
            this.pendingReports.push(() => this.report(context, value, error));
        } else if (this.errorHandling === ErrorHandling.ThrowAggregate) {
            this.errors.push(error);
        } else if (onError) {
            onError(error);
        } else if (logLevel <= LogLevels.Warning) {
            const model = Reflect.getPrototypeOf(context.target)?.constructor.name ?? "Object";
            // eslint-disable-next-line no-console
            console.warn(`${model}.fromJSON: json.${error.path} ${error.reason}:`, value);
        }
    }

}
