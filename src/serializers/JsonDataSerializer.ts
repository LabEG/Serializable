import { type PropertyNameResolver, serializableEntries } from "./SerializableEntries.js";
import { resolvePropertyName } from "../core/SettingsResolver.js";

export class JsonDataSerializer {

    private readonly nameOf: PropertyNameResolver;

    public constructor (nameOf: PropertyNameResolver = resolvePropertyName) {
        this.nameOf = nameOf;
    }

    /** Always return a plain root, but keep untouched nested values by reference. */
    public serialize (target: object): Record<string, unknown> {
        const result: Record<string, unknown> = {};
        this.writeProperties(target, result, new WeakMap());
        return result;
    }

    private writeProperties (target: object, result: Record<string, unknown>, seen: WeakMap<object, object>): boolean {
        seen.set(target, result);
        let changed = false;
        for (const [name, value, originalName] of serializableEntries(target, this.nameOf)) {
            const serialized = this.serializeValue(value, seen);
            changed ||= name !== originalName || !Object.is(value, serialized);
            Object.defineProperty(result, name, { value: serialized, enumerable: true, writable: true, configurable: true });
        }
        return changed || Object.keys(result).length !== Object.getOwnPropertyNames(target).length;
    }

    private serializeValue (value: unknown, seen: WeakMap<object, object>): unknown {
        // Leave Date, Serializable and custom JSON hooks to JSON.stringify.
        if (value === null || typeof value !== "object" || typeof Reflect.get(value, "toJSON") === "function") {
            return value;
        }
        const previous = seen.get(value);
        if (previous !== void 0) {
            return previous;
        }

        const result = Array.isArray(value) ? this.serializeArray(value, seen) : this.serializeObject(value, seen);
        seen.set(value, result);
        return result;
    }

    private serializeObject (target: object, seen: WeakMap<object, object>): object {
        const result: Record<string, unknown> = {};
        return this.writeProperties(target, result, seen) ? result : target;
    }

    private serializeArray (items: readonly unknown[], seen: WeakMap<object, object>): readonly unknown[] {
        const result = items.slice();
        seen.set(items, result);
        let changed = false;
        for (const [index, item] of items.entries()) {
            const serialized = this.serializeValue(item, seen);
            if (!Object.is(serialized, item)) {
                result[index] = serialized;
                changed = true;
            }
        }
        return changed ? result : items;
    }

}
