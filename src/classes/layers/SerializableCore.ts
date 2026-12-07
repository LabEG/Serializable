
/* eslint-disable @typescript-eslint/no-unsafe-argument */

import { SerializationSettings } from "../../models/SerializationSettings.js";

let defaultSettings: SerializationSettings = new SerializationSettings();

/**
 * Base layer of the Serializable inheritance chain. Keeps the deserialization error handler
 * and the resolution of JSON property names.
 *
 * @abstract
 * @class SerializableCore
 */
export abstract class SerializableCore {

    /**
     * Global default settings for all serialization and deserialization operations.
     * These settings can be overridden per operation by passing custom settings.
     *
     * @static
     * @type {SerializationSettings}
     * @memberof SerializableCore
     */
    public static get defaultSettings (): SerializationSettings {
        return defaultSettings;
    }

    public static set defaultSettings (settings: SerializationSettings) {
        defaultSettings = settings;
    }

    /**
     * Handles type mismatch errors during deserialization.
     * By default, logs an error to the console. Can be overridden in subclasses to implement
     * custom error handling such as throwing exceptions, logging to external services, or
     * collecting validation errors.
     *
     * @public
     * @param {string} prop - The name of the property that has a type mismatch
     * @param {string} message - A description of the type error
     * @param {unknown} jsonValue - The actual value that caused the type mismatch
     * @memberof SerializableCore
     * @example
     * ```typescript
     * class User extends Serializable {
     *   onWrongType(prop: string, message: string, jsonValue: unknown): void {
     *     throw new Error(`Invalid ${prop}: ${message}`);
     *   }
     * }
     * ```
     */
    public onWrongType (prop: string, message: string, jsonValue: unknown): void {
        // eslint-disable-next-line no-console
        console.error(`${this.constructor.name}.fromJSON: json.${prop} ${message}:`, jsonValue);
    }

    /**
     * Determines the JSON property name for a given class property.
     * Takes into account @JsonName decorators and naming strategies (camelCase, snake_case, etc.)
     * defined in the serialization settings.
     *
     * @public
     * @param {string} property - The source property name as defined in the class
     * @param {Partial<SerializationSettings>} [settings] - Optional settings to override default naming behavior
     * @returns {string} The transformed property name to use in JSON
     * @memberof SerializableCore
     * @example
     * ```typescript
     * // With @JsonName decorator
     * class User extends Serializable {
     *   @JsonName("user_name")
     *   userName: string;
     * }
     * // user.getJsonPropertyName("userName") returns "user_name"
     * ```
     * @remarks
     * The property name is resolved in the following priority order:
     * 1. `@JsonName` decorator
     * 2. Naming strategy passed in `settings`
     * 3. Naming strategy from the `@JsonObject` decorator of the class
     * 4. Naming strategy from `Serializable.defaultSettings`
     * 5. The original property name
     */
    // eslint-disable-next-line max-statements
    public getJsonPropertyName (property: string, settings?: Partial<SerializationSettings>): string {
        if (Reflect.hasMetadata("ts-serializable:jsonName", this.constructor.prototype, property)) {
            return Reflect.getMetadata("ts-serializable:jsonName", this.constructor.prototype, property) as string;
        }

        if (settings?.namingStrategy) {
            return settings.namingStrategy.toJsonName(property);
        }

        if (Reflect.hasMetadata("ts-serializable:jsonObject", this.constructor)) {
            const objectSettings: Partial<SerializationSettings> = Reflect.getMetadata(
                "ts-serializable:jsonObject",
                this.constructor
            ) as Partial<SerializationSettings>;
            return objectSettings.namingStrategy?.toJsonName(property) ?? property;
        }

        if (defaultSettings.namingStrategy) {
            const { namingStrategy } = defaultSettings;
            return namingStrategy.toJsonName(property);
        }

        return property;
    }

}
