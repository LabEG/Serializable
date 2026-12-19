import { JsonDataSerializer } from "../serializers/JsonDataSerializer.js";
import { Serializable } from "../classes/Serializable.js";

/**
 * Serializes an object or Serializable instance to a plain JavaScript object suitable for JSON conversion.
 * This function iterates through all own properties and creates a new object with transformed property names,
 * respecting @jsonIgnore decorators and naming strategies.
 *
 * @param {Serializable | object} obj - The object or Serializable instance to serialize
 * @returns {Record<string, unknown>} A plain object with all serializable properties
 *
 * @remarks
 * - Symbol properties are skipped
 * - Properties marked with @jsonIgnore are excluded
 * - Property names are transformed according to @jsonName decorators and naming strategies
 * - Instances of `Serializable` subclasses are serialized by their own `toJSON` method,
 *   any other object is serialized directly by the shared serializer
 *
 * @example
 * ```typescript
 * import "reflect-metadata";
 * import { jsonIgnore, jsonProperty, toJSON } from "ts-serializable";
 *
 * class User {
 *   @jsonProperty(String)
 *   firstName: string = "John";
 *
 *   @jsonProperty(String)
 *   lastName: string = "Doe";
 *
 *   @jsonIgnore()
 *   password: string = "secret";
 * }
 *
 * const user = new User();
 * const json = toJSON(user);
 * // Returns: { firstName: "John", lastName: "Doe" }
 * // Note: password is excluded due to @jsonIgnore
 * ```
 */
export const toJSON = (obj: Serializable | object): Record<string, unknown> => (obj instanceof Serializable ?
    obj.toJSON() :
    new JsonDataSerializer().serialize(obj));
