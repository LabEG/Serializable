import { JsonDeserializer } from "../classes/layers/JsonDeserializer.js";
import type { JsonSerializer } from "../classes/layers/JsonSerializer.js";

const isSerializableMember = (property: string | symbol): boolean => {
    let proto: object = JsonDeserializer.prototype;

    while (proto !== Object.prototype) {
        if (Object.hasOwn(proto, property)) {
            return true;
        }

        proto = Object.getPrototypeOf(proto) as object;
    }

    return false;
};

/**
 * Returns a proxy that provides the methods of Serializable for an object without the base class.
 * The object itself stays the owner of its properties, all reads and writes are addressed to it.
 *
 * @param {object} obj - The object without the Serializable base class
 * @returns {JsonSerializer} The object with the methods of Serializable
 */
export const createSerializableProxy = (obj: object): JsonSerializer => new Proxy(obj as unknown as JsonSerializer, {
    get: (target: JsonSerializer, property: string | symbol): unknown => {
        if (property !== "constructor" && isSerializableMember(property)) {
            const method: unknown = Reflect.get(JsonDeserializer.prototype, property);
            return method;
        }

        const value: unknown = Reflect.get(target, property, target);
        return value;
    },
    set: (target: JsonSerializer, property: string | symbol, value: unknown): boolean => Reflect.set(target, property, value, target)
});
