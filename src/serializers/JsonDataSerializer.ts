import { DateFormatHandling } from "../enums/DateFormatHandling.js";
import { ReferencePath } from "./ReferencePath.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { formatDate } from "../core/Dates.js";
import { resolveSettings } from "../core/SettingsResolver.js";
import { serializableEntries } from "./SerializableEntries.js";

const omit = Symbol("omit circular reference");

export class JsonDataSerializer {

    private readonly references = new ReferencePath();

    private readonly seen = new WeakMap<object, object>();

    private readonly prototype: { toJSON: () => object };

    private readonly options?: Partial<SerializationSettings>;

    public constructor (model: { prototype: { toJSON: () => object } }, options?: Partial<SerializationSettings>) {
        this.prototype = model.prototype;
        // JSON.stringify passes the containing property key to toJSON.
        this.options = typeof options === "object" ? options : void 0;
    }

    public serialize (target: object): Record<string, unknown> {
        return this.references.visit(target, "$", () => this.writeObject(target, "$", true) as Record<string, unknown>);
    }

    private writeObject (target: object, path: string, root = false): object {
        const settings = resolveSettings(target, this.options);
        const result: Record<string, unknown> = {};
        let changed = root;
        for (const [name, value, key, original] of serializableEntries(target, settings)) {
            const serialized = this.serializeValue(value, `${path}.${name}`, settings);
            if (serialized !== omit) {
                changed ||= name !== key || !Object.is(original, serialized);
                Object.defineProperty(result, name, { value: serialized, enumerable: true, writable: true, configurable: true });
            }
        }
        return changed || Object.keys(result).length !== Object.getOwnPropertyNames(target).length ? result : target;
    }

    private serializeValue (value: unknown, path: string, settings: SerializationSettings): unknown {
        if (value === null || typeof value !== "object") {
            return value;
        }
        if (value instanceof Date && settings.dateFormatHandling === DateFormatHandling.MicrosoftDateFormat) {
            return Number.isNaN(value.getTime()) ? null : formatDate(value, settings.dateFormatHandling);
        }
        const reference = this.references.reference(value, path, settings.referenceLoopHandling);
        if (reference !== void 0) {
            return reference === null ? omit : { $ref: reference };
        }
        return this.seen.get(value) ?? this.writeNested(value, path, settings);
    }

    private writeNested (value: object, path: string, settings: SerializationSettings): object {
        const hook: unknown = Reflect.get(value, "toJSON");
        if (typeof hook === "function" && hook !== this.prototype.toJSON) {
            return value;
        }
        const result = this.references.visit(value, path, () => (Array.isArray(value) ?
            this.serializeArray(value, path, settings) :
            this.writeObject(value, path)));
        this.seen.set(value, result);
        return result;
    }

    private serializeArray (items: readonly unknown[], path: string, settings: SerializationSettings): readonly unknown[] {
        const result: unknown[] = [];
        let changed = false;
        for (const [index, item] of items.entries()) {
            const serialized = this.serializeValue(item, `${path}[${String(index)}]`, settings);
            changed ||= !Object.is(serialized, item);
            if (serialized !== omit) {
                result.push(serialized);
            }
        }
        return changed ? result : items;
    }

}
