import { JsonDataSerializer } from "../serializers/JsonDataSerializer.js";
import { Serializable } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Serialize a plain class or delegate to the `Serializable` instance's `toJSON` override.
 * Processes own string keys, including non-enumerable fields, but skips symbols and `@jsonIgnore` fields.
 *
 * @param obj - Source object. Property names are resolved using `@jsonName` and the naming strategy.
 * @param settings - Optional per-call overrides, also applied to nested models.
 * @returns A record that can share unchanged values with the source. It is not a deep copy.
 * @throws {TypeError} A cycle was encountered in `ReferenceLoopHandling.Error` mode.
 *
 * @remarks
 * Avoid duplicate output names: the last value wins in JSON. FormData appends each entry instead.
 *
 * @example
 * ```typescript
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
// eslint-disable-next-line @typescript-eslint/unified-signatures -- keep array.map(toJSON) compatible with its numeric index
export function toJSON (obj: object, settings: Partial<SerializationSettings> | undefined): Record<string, unknown>;

/** Use class or global settings; this overload also accepts direct use as `array.map(toJSON)`. */
export function toJSON (obj: object): Record<string, unknown>;
export function toJSON (obj: object, settings?: Partial<SerializationSettings>): Record<string, unknown> {
    const options = typeof settings === "object" ? settings : void 0;
    return obj instanceof Serializable ? obj.toJSON(options) : new JsonDataSerializer(Serializable, options).serialize(obj);
}
