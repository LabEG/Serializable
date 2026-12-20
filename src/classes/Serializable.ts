import { FormDataSerializer } from "../serializers/FormDataSerializer.js";
import { JsonDataDeserializer } from "../deserializers/JsonDataDeserializer.js";
import { JsonDataSerializer } from "../serializers/JsonDataSerializer.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";
import { defaults } from "../core/SettingsResolver.js";

/**
 * Base for models that read decorated fields and write JSON or FormData. Static factories
 * require a zero-argument constructor. Plain classes can use the standalone functions instead.
 * @example
 * ```typescript
 * import { Serializable, jsonProperty } from "ts-serializable";
 *
 * class User extends Serializable {
 *   @jsonProperty(String)
 *   name = "";
 *
 *   @jsonProperty(Number)
 *   age = 0;
 * }
 *
 * const user = User.fromJSON({ name: "John", age: 30 });
 * const json = user.toJSON();
 * ```
 */
export class Serializable {

    /** Shared defaults for subclasses and standalone operations. */
    public static get defaultSettings (): SerializationSettings {
        return defaults.settings;
    }

    /** Replace the shared defaults, even when called through a subclass. Prefer call options for temporary changes. */
    public static set defaultSettings (settings: SerializationSettings) {
        defaults.settings = settings;
    }

    /**
     * Create a model and read its initialized fields. A failed conversion keeps the initial value.
     *
     * @param json - A decoded record or model instance, not JSON text.
     * @param settings - Options for this operation, including its nested models.
     * @returns A fresh instance of the class on which the factory was called.
     * @throws {AggregateError} All input errors when `errorHandling` is `ErrorHandling.ThrowAggregate`.
     * @example
     * ```typescript
     * const user = User.fromJSON({ name: "John", age: 30 });
     * ```
     */
    public static fromJSON<T extends Serializable> (
        this: new () => T,
        json: object,
        settings?: Partial<SerializationSettings>
    ): T {
        return new this().fromJSON(json, settings);
    }

    /**
     * Parse JSON text before constructing and populating a model.
     *
     * @param str - JSON text representing a single record.
     * @param settings - Overrides passed to the instance's `fromJSON` method.
     * @returns A new instance populated from the decoded value.
     * @throws {SyntaxError} Invalid JSON text, regardless of `errorHandling`.
     * @throws {AggregateError} Input errors in `ErrorHandling.ThrowAggregate` mode.
     * @example
     * ```typescript
     * const user = User.fromString('{"name":"John","age":30}');
     * ```
     */
    public static fromString<T extends Serializable> (
        this: new () => T,
        str: string,
        settings?: Partial<SerializationSettings>
    ): T {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        return new this().fromJSON(JSON.parse(str), settings);
    }

    /**
     * Update this instance. Missing fields are preserved unless default population is enabled.
     * Invalid or non-writable fields are reported using the selected error policy.
     * @returns This same instance, not a clone.
     * @throws {AggregateError} In aggregate mode, after applying valid updates without rollback.
     */
    public fromJSON (json: object, settings?: Partial<SerializationSettings>): this {
        return new JsonDataDeserializer(Serializable).deserialize(this, json, settings);
    }

    /**
     * Parse a JSON string and update this instance using `fromJSON`.
     * @throws {SyntaxError} Invalid JSON text.
     * @throws {AggregateError} Input errors in `ErrorHandling.ThrowAggregate` mode.
     */
    public fromString (str: string, settings?: Partial<SerializationSettings>): this {
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
        return this.fromJSON(JSON.parse(str), settings);
    }

    /**
     * Apply names, converters and exclusions. Nested model overrides calling `super.toJSON()`
     * share the active traversal. Unchanged values can retain their identity.
     * @returns A plain record, not a JSON string or deep copy.
     * @throws {TypeError} A cycle was found in `ReferenceLoopHandling.Error` mode.
     */
    public toJSON (settings?: Partial<SerializationSettings>): Record<string, unknown> {
        return new JsonDataSerializer(Serializable, settings).serialize(this);
    }

    /** Encode `toJSON()` as JSON text. Values without native JSON support need a converter, e.g. for bigint. */
    public toString (): string {
        return JSON.stringify(this.toJSON());
    }

    /**
     * Append fields to a new or existing multipart form without calling `toJSON` overrides.
     * @param formPrefix - Optional prefix joined to the first field with a dot.
     * @param formData - Existing form to append to, retaining prior entries.
     * @param settings - Overrides including `arrayFormat` and `dateFormatHandling`.
     * @returns The supplied form, or a new form if omitted.
     */
    public toFormData (formPrefix?: string, formData?: FormData, settings?: Partial<SerializationSettings>): FormData {
        return new FormDataSerializer(formData, settings).serialize(this, formPrefix);
    }

}
