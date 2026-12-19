import { type IDeserializationContext, NOT_MATCHED } from "../deserialization-strategies/IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { getDeserializationStrategies } from "../deserialization-strategies/DeserializationStrategies.js";
import { jsonTypes } from "../core/Metadata.js";
import { resolvePropertyName } from "../core/SettingsResolver.js";

type Settings = Partial<SerializationSettings>;

interface IModel {
    fromJSON: (json: object, settings?: Settings) => object;
    getJsonPropertyName: (property: string, settings?: Settings) => string;
    // eslint-disable-next-line @typescript-eslint/max-params
    deserializeProperty: (prop: string, types: AcceptedTypes[], value: unknown, settings?: Settings) => unknown;
    onWrongType: (prop: string, message: string, value: unknown) => void;
}

interface IModelConstructor {
    readonly prototype: IModel;
    new (): IModel;
}

interface IField {
    readonly target: object;
    readonly prop: string;
    readonly path: string;
    readonly settings?: Settings;
}

/** Matching has no implicit fallback: both null and undefined can be successful results. */
export const tryDeserializeValue = (types: AcceptedTypes[], value: unknown, context: IDeserializationContext): unknown => {
    for (const type of types) {
        for (const strategy of getDeserializationStrategies(type)) {
            const result = strategy.deserialize(type, value, context);
            if (result !== NOT_MATCHED) {
                return result;
            }
        }
    }
    return NOT_MATCHED;
};

// eslint-disable-next-line @typescript-eslint/max-params
export const logWrongType = (target: object, prop: string, message: string, value: unknown): void => {
    // eslint-disable-next-line no-console
    console.error(`${target.constructor.name}.fromJSON: json.${prop} ${message}:`, value);
};

/** The facade supplies its constructor so plain objects never need injected methods. */
export class JsonDataDeserializer {

    private readonly model: IModelConstructor;

    private readonly overridePaths = new WeakMap<object, string>();

    public constructor (model: IModelConstructor) {
        this.model = model;
    }

    // eslint-disable-next-line @typescript-eslint/max-params
    public deserialize<T extends object> (target: T, json: unknown, settings?: Settings, path = this.overridePaths.get(target) ?? ""): T {
        if (json === null || Array.isArray(json) || typeof json !== "object") {
            this.report(target, String(json), "is not an object", json);
            return target;
        }

        for (const prop of Object.keys(target)) {
            this.populateField({ target, prop, settings, path: path === "" ? prop : `${path}.${prop}` }, json);
        }
        return target;
    }

    // eslint-disable-next-line @typescript-eslint/max-params
    public deserializeProperty (target: object, prop: string, types: AcceptedTypes[], value: unknown, settings?: Settings): unknown {
        const path = this.overridePaths.get(target) ?? prop;
        return this.convert({ target, prop, settings, path }, types, value);
    }

    private populateField (field: IField, json: object): void {
        const { target, prop, settings } = field;
        const name = target instanceof this.model ?
            target.getJsonPropertyName(prop, settings) :
            resolvePropertyName(target, prop, settings);
        // Copies of model instances use their original property names.
        const key = Object.hasOwn(json, name) ? name : prop;
        if (Object.hasOwn(json, key)) {
            const types = jsonTypes.get(target, prop);
            if (types !== void 0) {
                Reflect.set(target, prop, this.read(field, types, Reflect.get(json, key)));
            }
        }
    }

    private convert (field: IField, types: AcceptedTypes[], value: unknown): unknown {
        const { target, prop, path, settings } = field;
        const context: IDeserializationContext = {
            path,
            settings,
            deserializeElement: (index, itemTypes, item) => this.read({ ...field, path: `${path}[${String(index)}]` }, itemTypes, item),
            deserializeObject: (child, json) => this.readObject(child, json, field),
            reportError: (message, invalid) => this.report(target, prop, message, invalid)
        };
        const result = tryDeserializeValue(types, value, context);
        if (result !== NOT_MATCHED) {
            return result;
        }

        context.reportError("is invalid", value);
        return Reflect.get(target, prop);
    }

    private read (field: IField, types: AcceptedTypes[], value: unknown): unknown {
        const { target, prop, settings } = field;
        if (target instanceof this.model && target.deserializeProperty !== this.model.prototype.deserializeProperty) {
            return this.withPath(target, field.path, () => target.deserializeProperty(prop, types, value, settings));
        }
        return this.convert(field, types, value);
    }

    private readObject (target: object, json: object, field: IField): object {
        if (target instanceof this.model && target.fromJSON !== this.model.prototype.fromJSON) {
            return this.withPath(target, field.path, () => target.fromJSON(json, field.settings));
        }
        return this.deserialize(target, json, field.settings, field.path);
    }

    // Keep the path across synchronous calls to super without changing the public hook signatures.
    private withPath<T> (target: object, path: string, call: () => T): T {
        const previous = this.overridePaths.get(target);
        this.overridePaths.set(target, path);
        try {
            return call();
        } finally {
            if (previous === void 0) {
                this.overridePaths.delete(target);
            } else {
                this.overridePaths.set(target, previous);
            }
        }
    }

    // eslint-disable-next-line @typescript-eslint/max-params
    private report (target: object, prop: string, message: string, value: unknown): void {
        if (target instanceof this.model) {
            target.onWrongType(prop, message, value);
        } else {
            logWrongType(target, prop, message, value);
        }
    }

}
