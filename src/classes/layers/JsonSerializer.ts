
/* eslint-disable no-prototype-builtins */

import { JsonDeserializer } from "./JsonDeserializer.js";

/**
 * Layer of the Serializable inheritance chain that serializes instances to JSON.
 *
 * @abstract
 * @class JsonSerializer
 */
export abstract class JsonSerializer extends JsonDeserializer {

    /**
     * Serializes the current instance to a plain JavaScript object.
     * Respects @JsonIgnore decorators to exclude specific properties from serialization.
     * Applies naming strategies and @JsonName decorators for property name transformation.
     *
     * @returns {Record<string, unknown>} A plain object representation of the instance
     * @memberof JsonSerializer
     * @example
     * ```typescript
     * const user = new User();
     * user.name = "John";
     * user.age = 30;
     * const json = user.toJSON(); // { name: "John", age: 30 }
     * ```
     */
    public toJSON (): Record<string, unknown> {
        const toJson: Record<string, unknown> = {};
        const keys = Reflect.ownKeys(this);

        for (const key of keys) {
            if (typeof key === "symbol") {
                // eslint-disable-next-line no-continue
                continue;
            }

            if (this.hasOwnProperty(key)) {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                if (Reflect.getMetadata("ts-serializable:jsonIgnore", this.constructor.prototype, key) !== true) {
                    const toProp = this.getJsonPropertyName(key);
                    Reflect.set(toJson, toProp, Reflect.get(this, key));
                }
            }
        }

        return toJson;
    }

    /**
     * Serializes the current instance to a JSON string.
     * This is a convenience method that combines toJSON() with JSON.stringify().
     *
     * @returns {string} A JSON string representation of the instance
     * @memberof JsonSerializer
     * @example
     * ```typescript
     * const user = new User();
     * user.name = "John";
     * user.age = 30;
     * const jsonString = user.toString(); // '{"name":"John","age":30}'
     * ```
     */
    public toString (): string {
        return JSON.stringify(this.toJSON());
    }

}
