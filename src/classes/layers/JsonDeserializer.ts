
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable no-prototype-builtins */

import type { AcceptedTypes } from "../../models/AcceptedType.js";
import { SerializableCore } from "./SerializableCore.js";
import type { SerializationSettings } from "../../models/SerializationSettings.js";
import { fromJSON } from "../../functions/FromJSON.js";

/*
 * Types processed by the dedicated branches of deserializeProperty and the native types
 * that can not be created from a JSON object, they must not be treated as classes without the base class
 */
const typesNotToInstantiate: unknown[] = [Boolean, Date, Number, String, Symbol];

if (typeof File !== "undefined") {
    typesNotToInstantiate.push(File);
}

/**
 * Layer of the Serializable inheritance chain that populates instances from JSON.
 *
 * @abstract
 * @class JsonDeserializer
 */
export abstract class JsonDeserializer extends SerializableCore {

    /**
     * Populates the current instance's properties with data from a JSON object.
     * Uses metadata from decorators to determine how to deserialize each property.
     *
     * @param {object} json - The JSON object containing data to populate the instance
     * @param {Partial<SerializationSettings>} [settings] - Optional settings to override default serialization behavior
     * @returns {this} The current instance for method chaining
     * @memberof JsonDeserializer
     * @example
     * ```typescript
     * const user = new User();
     * user.fromJSON({ name: "John", age: 30 });
     * ```
     * @remarks
     * If `json` is not an object (null, array or primitive), `onWrongType` is called
     * and the instance is returned unchanged. For deep copy operations the original
     * property names are used as a fallback when transformed JSON names are not found.
     */
    // eslint-disable-next-line max-statements
    public fromJSON (json: object, settings?: Partial<SerializationSettings>): this {
        const unknownJson: unknown = json;

        if (
            unknownJson === null ||
            Array.isArray(unknownJson) ||
            typeof unknownJson !== "object"
        ) {
            this.onWrongType(String(unknownJson), "is not an object", unknownJson);
            return this;
        }

        // eslint-disable-next-line guard-for-in
        for (const thisProp in this) {
            // Naming strategy and jsonName decorator
            let jsonProp: string = this.getJsonPropertyName(thisProp, settings);

            // For deep copy
            if (!unknownJson.hasOwnProperty(jsonProp) && unknownJson.hasOwnProperty(thisProp)) {
                jsonProp = thisProp;
            }

            if (
                unknownJson.hasOwnProperty(jsonProp) &&
                this.hasOwnProperty(thisProp) &&
                Reflect.hasMetadata("ts-serializable:jsonTypes", this.constructor.prototype, thisProp)
            ) {
                const acceptedTypes: AcceptedTypes[] = Reflect.getMetadata(
                    "ts-serializable:jsonTypes",
                    this.constructor.prototype,
                    thisProp
                ) as AcceptedTypes[];
                const jsonValue: unknown = Reflect.get(unknownJson, jsonProp);

                Reflect.set(this, thisProp, this.deserializeProperty(thisProp, acceptedTypes, jsonValue, settings));
            }
        }

        return this;
    }

    /**
     * Populates the current instance's properties with data from a JSON string.
     * Automatically parses the JSON string before populating properties.
     *
     * @param {string} str - The JSON string to parse and use for populating the instance
     * @param {Partial<SerializationSettings>} [settings] - Optional settings to override default serialization behavior
     * @returns {this} The current instance for method chaining
     * @memberof JsonDeserializer
     * @throws {SyntaxError} If the string is not valid JSON
     * @example
     * ```typescript
     * const user = new User();
     * user.fromString('{"name":"John","age":30}');
     * ```
     */
    public fromString (str: string, settings?: Partial<SerializationSettings>): this {
        return this.fromJSON(JSON.parse(str), settings);
    }

    /**
     * Deserializes a single property value based on its accepted types.
     * This method is used internally during deserialization to convert JSON values
     * to the appropriate TypeScript types defined by decorators.
     *
     * @public
     * @param {string} prop - The name of the property being deserialized
     * @param {AcceptedTypes[]} acceptedTypes - Array of allowed types for this property
     * @param {unknown} jsonValue - The JSON value to deserialize
     * @param {Partial<SerializationSettings>} [settings] - Optional settings to override default behavior
     * @returns {unknown} The deserialized value matching one of the accepted types
     * @memberof JsonDeserializer
     * @remarks
     * Supported type conversions:
     * - `null` - Preserves null values
     * - `undefined` (void 0) - For deep copy operations
     * - `Boolean`, `Number`, `String` - Converts primitive values and wrapper objects
     * - `Object` - Converts plain objects
     * - `Date` - Parses ISO strings, Date objects, and validates date values
     * - `Array` - Recursively deserializes array elements
     * - `Serializable` subclasses - Creates instances and calls `fromJSON`
     * - Classes without the `Serializable` base class - Creates instances and populates them with `fromJSON`
     * - Instances of any other class - Keeps values that are already instances of the class
     *
     * If no type matches, calls `onWrongType` and returns the current value of the property.
     */
    // eslint-disable-next-line @typescript-eslint/max-params, complexity, max-lines-per-function, max-statements
    public deserializeProperty (
        prop: string,
        acceptedTypes: AcceptedTypes[],
        jsonValue: unknown,
        settings?: Partial<SerializationSettings>
    ): unknown {
        for (const acceptedType of acceptedTypes) { // Type Symbol is not a property
            if (// Null
                acceptedType === null &&
                jsonValue === null
            ) {
                return null;
            } else if (// Void, for deep copy classes only, JSON doesn't have a void type
                acceptedType === void 0 &&
                jsonValue === void 0
            ) {
                return void 0;
            } else if (// Boolean, Boolean
                acceptedType === Boolean &&
                (typeof jsonValue === "boolean" || jsonValue instanceof Boolean)
            ) {
                return Boolean(jsonValue);
            } else if (// Number, Number
                acceptedType === Number &&
                (typeof jsonValue === "number" || jsonValue instanceof Number)
            ) {
                return Number(jsonValue);
            } else if (// String, String
                acceptedType === String &&
                (typeof jsonValue === "string" || jsonValue instanceof String)
            ) {
                return String(jsonValue);
            } else if (// Object, Object
                acceptedType === Object &&
                (typeof jsonValue === "object")
            ) {
                return Object(jsonValue);
            } else if (// Date
                acceptedType === Date &&
                (typeof jsonValue === "string" || jsonValue instanceof String || jsonValue instanceof Date)
            ) {
                // 0 year, 0 month, 0 days, 0 hours, 0 minutes, 0 seconds
                let unicodeTime: number = new Date("0000-01-01T00:00:00.000").getTime();

                if (typeof jsonValue === "string") {
                    unicodeTime = Date.parse(jsonValue);
                } else if (jsonValue instanceof String) {
                    unicodeTime = Date.parse(String(jsonValue));
                } else if (jsonValue instanceof Date) {
                    unicodeTime = jsonValue.getTime();
                }
                if (isNaN(unicodeTime)) { // Preserve invalid time
                    this.onWrongType(prop, "is an invalid date", jsonValue);
                }

                return new Date(unicodeTime);
            } else if (// Array
                Array.isArray(acceptedType) &&
                Array.isArray(jsonValue)
            ) {
                if (acceptedType[0] === void 0) {
                    this.onWrongType(prop, "invalid type", jsonValue);
                }

                return jsonValue.map((arrayValue: unknown) => this.deserializeProperty(
                    prop,
                    acceptedType,
                    arrayValue,
                    settings
                ));
            } else if (// Serializable subclasses and classes without the base class
                acceptedType !== null &&
                acceptedType !== void 0 &&
                !Array.isArray(acceptedType) &&
                (acceptedType.prototype instanceof SerializableCore || !typesNotToInstantiate.includes(acceptedType)) &&
                jsonValue !== null &&
                jsonValue !== void 0 &&
                typeof jsonValue === "object" && !Array.isArray(jsonValue)
            ) {
                // eslint-disable-next-line @typescript-eslint/naming-convention
                const TypeConstructor = acceptedType as new () => JsonDeserializer;

                if (acceptedType.prototype instanceof SerializableCore) {
                    return new TypeConstructor().fromJSON(jsonValue, settings);
                }

                // Class without Serializable base class
                return fromJSON(new TypeConstructor(), jsonValue, settings);
            } else if (// Instance any other class, not Serializable, for parsing from other class instances
                acceptedType instanceof Function &&
                jsonValue instanceof acceptedType
            ) {
                return jsonValue;
            }
        }

        // Process incorrect type and return default value
        this.onWrongType(prop, "is invalid", jsonValue);

        return Reflect.get(this, prop);
    }

}
