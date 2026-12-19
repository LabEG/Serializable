import { JsonDataDeserializer, logWrongType } from "../deserializers/JsonDataDeserializer.js";
import { defaults, resolvePropertyName } from "../core/SettingsResolver.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { FormDataSerializer } from "../serializers/FormDataSerializer.js";
import { JsonDataSerializer } from "../serializers/JsonDataSerializer.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Base class that provides serialization and deserialization functionality for converting
 * objects to and from JSON format. This class uses decorators to define how properties
 * should be serialized and deserialized.
 *
 * @export
 * @class Serializable
 * @example
 * ```typescript
 * import "reflect-metadata";
 * import { Serializable, jsonProperty } from "ts-serializable";
 *
 * class User extends Serializable {
 *   @jsonProperty(String)
 *   name = "";
 *
 *   @jsonProperty(Number)
 *   age = 0;
 * }
 *
 * const user = User.fromJSON({ name: "John", age: 30 });
 * const json = user.toJSON();
 * ```
 */
export class Serializable {

    /** Shared defaults for subclasses and standalone operations. */
    public static get defaultSettings (): SerializationSettings {
        return defaults.settings;
    }

    public static set defaultSettings (settings: SerializationSettings) {
        defaults.settings = settings;
    }

    /**
     * Creates a new instance of the class and deserializes JSON data into it.
     * This is a convenient static method that combines instantiation and deserialization.
     *
     * @static
     * @template T - The type of the Serializable class
     * @param {object} json - The JSON object to deserialize
     * @param {Partial<SerializationSettings>} [settings] - Optional settings to override default serialization behavior
     * @returns {T} A new instance of the class with properties populated from the JSON
     * @memberof Serializable
     * @example
     * ```typescript
     * const user = User.fromJSON({ name: "John", age: 30 });
     * ```
     */
    public static fromJSON<T extends Serializable> (
        this: new () => T,
        json: object,
        settings?: Partial<SerializationSettings>
    ): T {
        return new this().fromJSON(json, settings);
    }

    /**
     * Creates a new instance of the class and deserializes JSON string data into it.
     * Automatically parses the JSON string before deserialization.
     *
     * @static
     * @template T - The type of the Serializable class
     * @param {string} str - The JSON string to parse and deserialize
     * @param {Partial<SerializationSettings>} [settings] - Optional settings to override default serialization behavior
     * @returns {T} A new instance of the class with properties populated from the parsed JSON
     * @memberof Serializable
     * @throws {SyntaxError} If the string is not valid JSON
     * @example
     * ```typescript
     * const user = User.fromString('{"name":"John","age":30}');
     * ```
     */
    public static fromString<T extends Serializable> (
        this: new () => T,
        str: string,
        settings?: Partial<SerializationSettings>
    ): T {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        return new this().fromJSON(JSON.parse(str), settings);
    }

    private static readonly nameOf = (target: object, property: string): string => (target instanceof Serializable ?
        target.getJsonPropertyName(property) :
        resolvePropertyName(target, property));

    /** Populate decorated fields, leaving absent fields untouched. */
    public fromJSON (json: object, settings?: Partial<SerializationSettings>): this {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        return jsonDataDeserializer.deserialize(this, json, settings);
    }

    /** Parse a JSON string and populate this instance. Invalid JSON throws SyntaxError. */
    public fromString (str: string, settings?: Partial<SerializationSettings>): this {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        return this.fromJSON(JSON.parse(str), settings);
    }

    /** Convert a single value, reporting a mismatch and keeping the current property if no type matches. */
    // eslint-disable-next-line @typescript-eslint/max-params
    public deserializeProperty (
        prop: string,
        acceptedTypes: AcceptedTypes[],
        jsonValue: unknown,
        settings?: Partial<SerializationSettings>
    ): unknown {
        // eslint-disable-next-line @typescript-eslint/no-use-before-define
        return jsonDataDeserializer.deserializeProperty(this, prop, acceptedTypes, jsonValue, settings);
    }

    /** Use `public override onWrongType(...)` to collect errors or throw instead of logging the invalid value. */
    public onWrongType (prop: string, message: string, jsonValue: unknown): void {
        logWrongType(this, prop, message, jsonValue);
    }

    /** Resolve explicit names and naming strategies for both input and output. */
    public getJsonPropertyName (property: string, settings?: Partial<SerializationSettings>): string {
        return resolvePropertyName(this, property, settings);
    }

    /** Apply names and exclusions to this model and nested objects without their own JSON hooks. */
    public toJSON (): Record<string, unknown> {
        return new JsonDataSerializer(Serializable.nameOf).serialize(this);
    }

    public toString (): string {
        return JSON.stringify(this.toJSON());
    }

    /** Append fields to a new or existing form, optionally under a dotted prefix. */
    public toFormData (formPrefix?: string, formData?: FormData): FormData {
        return new FormDataSerializer(Serializable.nameOf, formData).serialize(this, formPrefix);
    }

}

export const jsonDataDeserializer = new JsonDataDeserializer(Serializable);
