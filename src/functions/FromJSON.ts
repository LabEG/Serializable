import { JsonDataDeserializer } from "../deserializers/JsonDataDeserializer.js";
import { Serializable } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Populate a new or existing model from an object, not JSON text. For `Serializable`
 * instances this delegates to their `fromJSON` method, including overrides.
 *
 * Only enumerable own string fields with `@jsonProperty`, `@jsonLazyType` or `@jsonConverter`
 * are populated. The resolved key takes precedence over the original field name. Missing
 * keys leave fields unchanged by default, as do rejected values. Valid updates are not
 * rolled back when another field fails.
 *
 * @template T - A plain model or `Serializable` subclass.
 * @param obj - Target instance to update in place, or a zero-argument constructor.
 * @param json - Non-null, non-array object. Converters read plain input directly and
 * round-trip model fields through `serialize` then `deserialize` when copying an instance.
 * @param settings - Per-call overrides for the root and nested models. Input errors warn by default.
 * @returns The supplied instance or the newly constructed model.
 * @throws {AggregateError} In `ErrorHandling.ThrowAggregate` mode, after processing the
 * input, with the reported `DeserializationError` instances in `errors`.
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
