import type { AcceptedTypes } from "../models/AcceptedType.js";
import type { JsonConverter } from "../models/JsonConverter.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/** Both decorator conventions may supply symbol keys, even though the wire formats use strings. */
type FieldKey = string | symbol;

/** Minimal standard field context so consumers can also compile with legacy decorator types. */
interface IFieldContext {

    /** Excludes accessors, methods and class decorators. */
    readonly kind: "field";

    /** Model field name before aliasing. */
    readonly name: FieldKey;

    /** Constructor properties are not instance data. */
    readonly static: boolean;

    /** Native private names cannot be reached by string-key traversal. */
    readonly private: boolean;

    /** Defer registration until the instance exists. */
    addInitializer: (initialize: (this: object) => void) => void;
}

/** A decorator factory returns the same callable for either TypeScript emit mode. */
export interface IJsonFieldDecorator {

    /** Legacy decorator or explicit registration on a prototype or instance. */
    (target: object, property: FieldKey): void;

    /** Standard field decorator with no replacement initializer. */
    (value: undefined, context: IFieldContext): void;
}

/** Reject clearly disjoint declarations without requiring identical unions or collection element types. */
type Compatible<A, B> = [Extract<A, B> | Extract<B, A>] extends [never] ? never : unknown;

/** Dynamic tokens and private legacy keys do not expose enough information for a static check. */
type FieldCheck<Value, Owner, Key> = unknown extends Value ? unknown :
    Key extends keyof Owner ? Compatible<Value, Owner[Key]> : unknown;

/** Check a known field type while keeping private legacy fields and explicit registrations usable. */
export interface ITypedFieldDecorator<Value> {

    /** Legacy TypeScript supplies a prototype and the property key. */
    <Owner extends object, Key extends FieldKey>(
        target: Owner,
        property: Key & FieldCheck<Value, Owner, Key>
    ): void;

    /** Standard TypeScript exposes the field's type through the context's read accessor. */
    <Field>(value: undefined, context: IFieldContext & {
        readonly access: { get: (target: never) => Field };
    } & Compatible<Value, Field>): void;
}

/** One independent store per decorator family. */
interface IPropertyMetadata<T> {

    /** Bind one declaration to the field supplied by the compiler. */
    define: (value: T) => IJsonFieldDecorator;

    /** Read the nearest declaration from the instance or its prototype chain. */
    get: (target: object, property: FieldKey) => T | undefined;
}

/** Declaration order is independent of when an instance initializer runs. */
interface IEntry<T> {

    /** The actual decorator argument, not the current model field value. */
    readonly value: T;

    /** Monotonic within this family of decorators. */
    readonly order: number;
}

/** Look up live metadata so a later prototype registration remains visible to existing instances. */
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

/** Isolate registrations in a WeakMap without retaining discarded prototypes or model instances. */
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

/** Eager alternatives or a deferred factory for forward references. */
export const jsonTypes = propertyMetadata<AcceptedTypes[] | (() => AcceptedTypes[])>();

/** Bidirectional converters take precedence over regular type declarations. */
export const converters = propertyMetadata<JsonConverter<unknown>>();

/** Explicit wire aliases shared by input and output. */
export const jsonName = propertyMetadata<string>();

/** Output exclusion is independent of a field's input declaration. */
export const jsonIgnore = propertyMetadata<boolean>();

/** Class decorators receive the constructor in either compiler mode. */
const objectSettings = new WeakMap<object, Partial<SerializationSettings>>();

/** Replace the class's local options without modifying inherited settings. */
export const defineObjectSettings = (target: object, settings: Partial<SerializationSettings>): void => {
    objectSettings.set(target, settings);
};

/** Look for the nearest decorated constructor rather than trusting an own `constructor` field. */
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
