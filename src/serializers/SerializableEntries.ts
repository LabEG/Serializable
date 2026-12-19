import { jsonIgnore } from "../core/Metadata.js";

export type PropertyNameResolver = (target: object, key: string) => string;

/** Both output formats include non-enumerable own fields but omit symbols and ignored fields. */
export const serializableEntries = function *serializableEntries (
    target: object,
    nameOf: PropertyNameResolver
): Generator<[name: string, value: unknown, originalName: string]> {
    for (const key of Object.getOwnPropertyNames(target)) {
        if (jsonIgnore.get(target, key) !== true) {
            yield [nameOf(target, key), Reflect.get(target, key), key];
        }
    }
};
