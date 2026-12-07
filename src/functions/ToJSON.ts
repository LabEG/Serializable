
import { JsonSerializer } from "../classes/layers/JsonSerializer.js";
import type { Serializable } from "../classes/Serializable.js";
import { createSerializableProxy } from "./SerializableProxy.js";

/**
 * Serializes an object or Serializable instance to a plain JavaScript object suitable for JSON conversion.
 * This function iterates through all own properties and creates a new object with transformed property names,
 * respecting @JsonIgnore decorators and naming strategies.
 *
 * @param {Serializable | object} obj - The object or Serializable instance to serialize
 * @returns {Record<string, unknown>} A plain object with all serializable properties
 *
 * @remarks
 * - Symbol properties are skipped
 * - Properties marked with @JsonIgnore are excluded
 * - Property names are transformed according to @JsonName decorators and naming strategies
 * - Instances of `Serializable` subclasses are serialized by their own `toJSON` method,
 *   any other object is serialized by the same method of `Serializable`
 *
 * @example
 * ```typescript
 * class User {
 *   @JsonProperty()
 *   firstName: string = "John";
 *
 *   @JsonProperty()
 *   lastName: string = "Doe";
 *
 *   @JsonIgnore()
 *   password: string = "secret";
 * }
 *
 * const user = new User();
 * const json = toJSON(user);
 * // Returns: { firstName: "John", lastName: "Doe" }
 * // Note: password is excluded due to @JsonIgnore
 * ```
 */
export const toJSON = (obj: Serializable | object): Record<string, unknown> => (obj instanceof JsonSerializer ?
    obj.toJSON() :
    JsonSerializer.prototype.toJSON.call(createSerializableProxy(obj)));
