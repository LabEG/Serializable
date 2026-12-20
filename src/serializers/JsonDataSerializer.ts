import { DateFormatHandling } from "../enums/DateFormatHandling.js";
import { ReferencePath } from "./ReferencePath.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { formatDate } from "../core/Dates.js";
import { resolveSettings } from "../core/SettingsResolver.js";
import { serializableEntries } from "./SerializableEntries.js";

/** Distinguish an omitted back edge from an explicitly undefined field. */
const omit = Symbol("omit circular reference");

/** Converts decorated graphs without modifying the source or duplicating unchanged branches. */
export class JsonDataSerializer {

    /** A nested override can call super.toJSON() without forwarding the operation settings. */
    private static readonly overrides = new WeakMap<object, { engine: JsonDataSerializer; path: string }>();

    /** Tracks active ancestors separately from completed, reusable branches. */
    private readonly references = new ReferencePath();

    /** Only acyclic objects with their own settings are reusable across paths. */
    private readonly seen = new WeakMap<object, object>();

    /** Any back edge makes every enclosing result dependent on its current position. */
    private backEdges = 0;

    /** Identifies model overrides without importing the facade into the serializer. */
    private readonly prototype: { toJSON: () => object };

    /** Explicit call settings apply throughout this traversal. */
    private readonly options?: Partial<SerializationSettings>;

    /** Start a single JSON operation. Native JSON.stringify may supply a key instead of options. */
    public constructor (model: { prototype: { toJSON: () => object } }, options?: Partial<SerializationSettings>) {
        this.prototype = model.prototype;
        this.options = typeof options === "object" ? options : void 0;
    }

    /** Return a plain root object, or resume a nested model override at its existing path. */
    public serialize (target: object): Record<string, unknown> {
        const active = JsonDataSerializer.overrides.get(target);
        if (active) {
            return active.engine.writeObject(target, active.path, true) as Record<string, unknown>;
        }
        return this.references.visit(target, "$", () => this.writeObject(target, "$", true) as Record<string, unknown>);
    }

    /** Preserve nested identity when no field was renamed, converted or omitted. */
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

    /** Check the active path before consulting completed branches. */
    private serializeValue (value: unknown, path: string, settings: SerializationSettings): unknown {
        if (value === null || typeof value !== "object") {
            return value;
        }
        if (value instanceof Date && settings.dateFormatHandling === DateFormatHandling.MicrosoftDateFormat) {
            return Number.isNaN(value.getTime()) ? null : formatDate(value, settings.dateFormatHandling);
        }
        const reference = this.references.reference(value, path, settings.referenceLoopHandling);
        if (reference !== void 0) {
            this.backEdges += 1;
            return reference === null ? omit : { $ref: reference };
        }
        // The same array can inherit different formats and loop policies from each owner.
        return Array.isArray(value) ?
            this.references.visit(value, path, () => this.serializeArray(value, path, settings)) :
            this.seen.get(value) ?? this.writeNested(value, path);
    }

    /** Leave native and third-party hooks to JSON.stringify; run model overrides in this traversal. */
    private writeNested (value: object, path: string): object {
        const hook: unknown = Reflect.get(value, "toJSON");
        if (typeof hook === "function" && hook !== this.prototype.toJSON) {
            if (!Object.prototype.isPrototypeOf.call(this.prototype, value)) {
                return value;
            }
            return this.references.visit(value, path, () => this.callOverride(value, path));
        }
        const before = this.backEdges;
        const result = this.references.visit(value, path, () => this.writeObject(value, path));
        if (before === this.backEdges) {
            this.seen.set(value, result);
        }
        return result;
    }

    /** Scope super.toJSON() to this invocation, including when a user hook throws. */
    private callOverride (value: object, path: string): object {
        const { overrides } = JsonDataSerializer;
        overrides.set(value, { engine: this, path });
        try {
            return (value as { toJSON: (options?: Partial<SerializationSettings>) => object }).toJSON(this.options);
        } finally {
            overrides.delete(value);
        }
    }

    /** Skip omitted edges while retaining original indices in diagnostic paths. */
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
