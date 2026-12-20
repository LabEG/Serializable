import { jsonIgnore } from "../core/Metadata.js";
import { resolvePropertyName } from "../core/SettingsResolver.js";

/** Both output formats include non-enumerable own fields but omit symbols and ignored fields. */
export const serializableEntries = function *serializableEntries (
    target: object
): Generator<[name: string, value: unknown, originalName: string]> {
    for (const key of Object.getOwnPropertyNames(target)) {
        if (jsonIgnore.get(target, key) !== true) {
            yield [resolvePropertyName(target, key), Reflect.get(target, key), key];
        }
    }
};
