import { converters, jsonIgnore } from "../core/Metadata.js";
import { initialValues, resolvePropertyName } from "../core/SettingsResolver.js";
import { DefaultValueHandling } from "../enums/DefaultValueHandling.js";
import { NullValueHandling } from "../enums/NullValueHandling.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/** Checks a field against its initial value using timestamps for dates and `Object.is` otherwise. */
const isDefault = (defaults: object | undefined, key: string, value: unknown): boolean => {
    if (!defaults || !Object.hasOwn(defaults, key)) {
        return false;
    }
    const initial: unknown = Reflect.get(defaults, key);
    if (initial instanceof Date && value instanceof Date) {
        return initial.getTime() === value.getTime();
    }
    return Object.is(initial, value);
};

/**
 * Visits own string keys, including non-enumerable ones, for both JSON and FormData.
 * Filters ignored fields, nulls and defaults according to metadata and settings before conversion.
 * @yields The output name and converted value followed by the original name and value.
 */
export const serializableEntries = function *serializableEntries (
    target: object,
    settings: SerializationSettings
): Generator<[name: string, value: unknown, originalName: string, originalValue: unknown]> {
    const omitDefaults = settings.defaultValueHandling === DefaultValueHandling.Ignore ||
        settings.defaultValueHandling === DefaultValueHandling.IgnoreAndPopulate;
    const defaults = omitDefaults ? initialValues(target) : void 0;
    for (const key of Object.getOwnPropertyNames(target)) {
        if (jsonIgnore.get(target, key) !== true) {
            const value: unknown = Reflect.get(target, key);
            const ignoreNull = value === null && settings.nullValueHandling === NullValueHandling.Ignore;
            if (!ignoreNull && !isDefault(defaults, key, value)) {
                const converter = converters.get(target, key);
                yield [resolvePropertyName(target, key, settings), converter ? converter.serialize(value) : value, key, value];
            }
        }
    }
};
