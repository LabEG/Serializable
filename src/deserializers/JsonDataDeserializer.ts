import { DeserializationError, typeName } from "../models/DeserializationError.js";
import { type FieldInput, type IField, type IModelContext, readFields } from "./ModelFields.js";
import { type IDeserializationContext, NOT_MATCHED, SKIP_REFERENCE } from "../deserialization-strategies/IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { ErrorHandling } from "../enums/ErrorHandling.js";
import type { JsonConverter } from "../models/JsonConverter.js";
import { LogLevels } from "../enums/LogLevels.js";
import { ReferenceLoopHandling } from "../enums/ReferenceLoopHandling.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { elementAlternatives } from "../deserialization-strategies/ArrayStrategy.js";
import { resolveSettings } from "../core/SettingsResolver.js";
import { tryDeserializeValue } from "../deserialization-strategies/DeserializationStrategies.js";

/** Call-level overrides, distinct from a model's fully resolved settings. */
type Settings = Partial<SerializationSettings>;

/** Minimal contract for dispatching model overrides without importing the facade. */
interface IModel {

    /** Update a model with the same overrides as the containing operation. */
    fromJSON: (json: object, settings?: Settings) => object;
}

/** Identifies subclasses and distinguishes a user override from the default implementation. */
interface IModelConstructor {

    /** Source of the default `fromJSON` method. */
    readonly prototype: IModel;

    /** Model constructors are invoked without arguments. */
    new (): IModel;
}

/** The facade supplies its constructor so plain objects never need injected methods. */
export class JsonDataDeserializer {

    /** Carry the root operation across a nested override's call to `super.fromJSON()`. */
    private static readonly overrides = new WeakMap<object, { engine: JsonDataDeserializer; field: IField }>();

    /** Map active inputs to their destination models to reconnect compatible back edges. */
    private readonly active = new WeakMap<object, object>();

    /** Each root call owns one ordered collection of input failures. */
    private readonly errors: DeserializationError[] = [];

    /** Delay nested warnings until the entire array candidate has matched. */
    private pendingReports?: (() => void)[];

    /** The root policy also controls errors on plain children and nested overrides. */
    private errorHandling = ErrorHandling.Warning;

    /** Only instances of this constructor participate in override dispatch. */
    private readonly model: IModelConstructor;

    /** Create an operation for the supplied facade class. */
    public constructor (model: IModelConstructor) {
        this.model = model;
    }

    /** Update a target in place. Only the root call flushes the aggregate after traversal. */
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

    /** Reject scalar, null and array roots before reading fields. */
    private readInput (context: IModelContext, json: unknown): void {
        if (json === null || Array.isArray(json) || typeof json !== "object") {
            this.report(context, json, new DeserializationError(context.path || "$", "is not an object", ["Object"], json));
        } else {
            this.populate(context, json);
        }
    }

    /** Track only the active branch so a shared sibling is not mistaken for a cycle. */
    private populate (context: IModelContext, json: object): void {
        this.active.set(json, context.target);
        try {
            readFields(context, json, (field, input) => this.readValue(field, input));
        } finally {
            this.active.delete(json);
        }
    }

    /** Dispatch a resolved field without reading its source value again. */
    private readValue (field: IField, input: FieldInput): void {
        const { value } = input;
        if (input.kind === "unknown") {
            this.report(field, value, new DeserializationError(field.path, "is not a known member", [], value));
        } else if (input.kind === "missing") {
            this.write(field, value);
        } else if (input.kind === "converted") {
            this.applyConverter(field, input.converter, value);
        } else {
            this.assign(field, input.types, value);
        }
    }

    /** Frozen instances and getter-only properties reject writes without throwing from Reflect.set. */
    private write (field: IField, value: unknown): void {
        if (!Reflect.set(field.target, field.prop, value)) {
            this.report(field, value, new DeserializationError(field.path, "is not writable", [], value));
        }
    }

    /** Treat converter input failures as mismatches, but let user setters throw normally. */
    private applyConverter (field: IField, converter: JsonConverter<unknown>, value: unknown): void {
        let converted: unknown;
        try {
            converted = converter.deserialize(value);
        } catch (error) {
            const reason = error instanceof Error ? error.message : "conversion failed";
            this.report(field, value, new DeserializationError(field.path, reason, ["converter"], value));
            return;
        }
        this.write(field, converted);
    }

    /** Commit a complete match or report the field's final diagnostics without partial assignment. */
    private assign (field: IField, types: AcceptedTypes[], value: unknown): void {
        const failures: DeserializationError[] = [];
        const result = this.convert(field, types, value, failures);
        if (result === NOT_MATCHED) {
            for (const error of failures) {
                this.report(field, value, error);
            }
        } else if (result !== SKIP_REFERENCE) {
            this.write(field, result);
        }
    }

    /** Preserve indexed failures for one typed array, but discard diagnostics from rejected alternatives. */
    // eslint-disable-next-line @typescript-eslint/max-params
    private convert (field: IField, types: AcceptedTypes[], value: unknown, failures: DeserializationError[]): unknown {
        const start = failures.length;
        const arrayAlternatives = Array.isArray(value) ? elementAlternatives(field.arrayAlternatives ?? types) : void 0;
        let message = "is invalid";
        const context: IDeserializationContext = {
            path: field.path,
            settings: field.settings,
            options: field.options,
            alternatives: field.arrayAlternatives ?? (types.length > 1 ? types : void 0),
            collectErrors: this.errorHandling === ErrorHandling.ThrowAggregate,
            deserializeElement: (index, itemTypes, item) => {
                const element = { ...field, path: `${field.path}[${String(index)}]`, arrayAlternatives };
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
            failures.push(new DeserializationError(field.path, message, types.map(typeName), value));
        }
        return result;
    }

    /** Match a single declaration against the entire array before accepting it. */
    private matchArrayUnion (types: AcceptedTypes[], value: unknown[], context: IDeserializationContext): unknown {
        for (const type of types) {
            const result = this.matchCandidate(type, value, context);
            if (result !== NOT_MATCHED) {
                return result;
            }
        }
        return NOT_MATCHED;
    }

    /** Defer side effects because a later element can reject this candidate. */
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

    /** Apply the owner's reference policy before entering the child. */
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

    /** Use the shared engine for ordinary fields and preserve explicit subclass overrides. */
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

    /** Deliver each accepted diagnostic once. Log thresholds apply only to the built-in console warning. */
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
