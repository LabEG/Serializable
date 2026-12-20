import type { AcceptedTypes } from "../models/AcceptedType.js";
import type { JsonConverter } from "../models/JsonConverter.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

type FieldKey = string | symbol;

// Use only the standard field context we need, including in consumers with legacy decorator typings.
interface IFieldContext {
    readonly kind: "field";
    readonly name: FieldKey;
    readonly static: boolean;
    readonly private: boolean;
    addInitializer: (initialize: (this: object) => void) => void;
}

export interface IJsonFieldDecorator {
    (target: object, property: FieldKey): void;
    (value: undefined, context: IFieldContext): void;
}

interface IPropertyMetadata<T> {
    define: (value: T) => IJsonFieldDecorator;
    get: (target: object, property: FieldKey) => T | undefined;
}

interface IEntry<T> {
    readonly value: T;
    readonly order: number;
}

const lookup = <T>(registry: WeakMap<object, Map<FieldKey, IEntry<T>>>, target: object, key: FieldKey): IEntry<T> | undefined => {
    let current: object | null = target;
    while (current !== null) {
        const entry = registry.get(current)?.get(key);
        if (entry !== void 0) {
            return entry;
        }
        current = Reflect.getPrototypeOf(current);
    }
    return void 0;
};

const propertyMetadata = <T>(): IPropertyMetadata<T> => {
    const registry = new WeakMap<object, Map<FieldKey, IEntry<T>>>();
    let order = 0;

    const register = (target: object, key: FieldKey, entry: IEntry<T>): void => {
        let fields = registry.get(target);
        if (fields === void 0) {
            fields = new Map();
            registry.set(target, fields);
        }
        fields.set(key, entry);
    };

    const define = (value: T): IJsonFieldDecorator => (target, property) => {
        order += 1;
        const entry = { value, order };
        if (typeof property !== "object") {
            if (target !== void 0) {
                register(target, property, entry);
            }
        } else if (!property.private && !property.static) {
            const { name } = property;
            property.addInitializer(function registerField (this: object): void {
                // A legacy subclass can already have a later declaration when its standard base initializes.
                const inherited = lookup(registry, this, name);
                if (inherited === void 0 || inherited.order < entry.order) {
                    register(this, name, entry);
                }
            });
        }
    };

    return { define, get: (target, property) => lookup(registry, target, property)?.value };
};

export const jsonTypes = propertyMetadata<AcceptedTypes[] | (() => AcceptedTypes[])>();
export const converters = propertyMetadata<JsonConverter<unknown>>();
export const jsonName = propertyMetadata<string>();
export const jsonIgnore = propertyMetadata<boolean>();

const objectSettings = new WeakMap<object, Partial<SerializationSettings>>();

export const defineObjectSettings = (target: object, settings: Partial<SerializationSettings>): void => {
    objectSettings.set(target, settings);
};

export const getObjectSettings = (target: object): Partial<SerializationSettings> | undefined => {
    let prototype = Reflect.getPrototypeOf(target);
    while (prototype !== null) {
        const settings = objectSettings.get(prototype.constructor);
        if (settings !== void 0) {
            return settings;
        }
        prototype = Reflect.getPrototypeOf(prototype);
    }
    return void 0;
};
