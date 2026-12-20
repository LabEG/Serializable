import { JsonDataDeserializer } from "../deserializers/JsonDataDeserializer.js";
import { Serializable } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Deserializes an object into a new or existing instance. For JSON text use `Serializable.fromString`.
 * This function reads metadata from `@jsonProperty` decorators to determine property types
 * and performs appropriate type conversions. It supports both Serializable and plain object instances.
 *
 * @template T - The type of object being deserialized (extends Serializable or plain object)
 * @param obj - The target object or its zero-argument constructor
 * @param {object} json - The JSON object containing source data for deserialization
 * @param {Partial<SerializationSettings>} [settings] - Optional settings to customize deserialization behavior
 * @returns {T} The same object instance with properties populated from JSON
 * @throws {AggregateError} All input errors when `errorHandling` is `ErrorHandling.ThrowAggregate`.
 *
 * @remarks
 * If a class constructor is passed as `obj`, a new instance is created automatically.
 * Instances of `Serializable` subclasses are populated by their own `fromJSON` method,
 * any other object is populated directly by `JsonDataDeserializer`.
 *
 * @example
 * ```typescript
 * import { fromJSON, jsonProperty } from "ts-serializable";
 *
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
    const Model = obj as new () => T;
    const instance = typeof obj === "function" ? new Model() : obj;

    if (instance instanceof Serializable) {
        return instance.fromJSON(json, settings);
    }

    return new JsonDataDeserializer(Serializable).deserialize(instance, json, settings);
};
