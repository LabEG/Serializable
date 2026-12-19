import { Serializable, jsonDataDeserializer } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Deserializes JSON data into an existing object instance, populating its properties.
 * This function reads metadata from @jsonProperty decorators to determine property types
 * and performs appropriate type conversions. It supports both Serializable and plain object instances.
 *
 * @template T - The type of object being deserialized (extends Serializable or plain object)
 * @param {T} obj - The target object instance to populate with deserialized data
 * @param {object} json - The JSON object containing source data for deserialization
 * @param {Partial<SerializationSettings>} [settings] - Optional settings to customize deserialization behavior
 * @returns {T} The same object instance with properties populated from JSON
 *
 * @remarks
 * If a class constructor is passed as `obj`, a new instance is created automatically.
 * Instances of `Serializable` subclasses are populated by their own `fromJSON` method,
 * any other object is populated directly by the shared deserializer.
 *
 * @example
 * ```typescript
 * class Product {
 *   @jsonProperty(String)
 *   title = "";
 * }
 *
 * const product = new Product();
 * fromJSON(product, { title: "Laptop" });
 * ```
 */
export const fromJSON = <T extends object>(
    obj: T | (new () => T),
    json: object,
    settings?: Partial<SerializationSettings>
): T => {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    const ClassConstructor = obj as new () => T;
    const instance: T = typeof obj === "function" ? new ClassConstructor() : obj;

    if (instance instanceof Serializable) {
        return instance.fromJSON(json, settings);
    }

    return jsonDataDeserializer.deserialize(instance, json, settings);
};
