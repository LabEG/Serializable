
import { FormDataSerializer } from "./layers/FormDataSerializer.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Base class that provides serialization and deserialization functionality for converting
 * objects to and from JSON format. This class uses decorators to define how properties
 * should be serialized and deserialized.
 *
 * The methods are grouped by responsibility in the layers of the inheritance chain:
 * SerializableCore, JsonDeserializer, JsonSerializer and FormDataSerializer.
 *
 * @export
 * @class Serializable
 * @example
 * ```typescript
 * class User extends Serializable {
 *   @JsonProperty()
 *   name: string;
 *
 *   @JsonProperty()
 *   age: number;
 * }
 *
 * const user = User.fromJSON({ name: "John", age: 30 });
 * const json = user.toJSON();
 * ```
 */
export class Serializable extends FormDataSerializer {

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

}
