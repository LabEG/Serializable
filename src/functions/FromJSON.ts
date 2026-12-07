
import { JsonDeserializer } from "../classes/layers/JsonDeserializer.js";
import type { Serializable } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { createSerializableProxy } from "./SerializableProxy.js";

/**
 * Deserializes JSON data into an existing object instance, populating its properties.
 * This function reads metadata from @JsonProperty decorators to determine property types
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
 * any other object is populated by the same method of `Serializable`.
 *
 * @example
 * ```typescript
 * class Product {
 *   @JsonProperty(String)
 *   title: string;
 * }
 *
 * const product = new Product();
 * fromJSON(product, { title: "Laptop" });
 * ```
 */
export const fromJSON = <T extends (Serializable | object)>(
    obj: T | (new () => T),
    json: object,
    settings?: Partial<SerializationSettings>
): T => {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    const ClassConstructor = obj as new () => T;
    const instance: T = typeof obj === "function" ? new ClassConstructor() : obj;

    if (instance instanceof JsonDeserializer) {
        return instance.fromJSON(json, settings) as T;
    }

    JsonDeserializer.prototype.fromJSON.call(createSerializableProxy(instance), json, settings);

    return instance;
};
