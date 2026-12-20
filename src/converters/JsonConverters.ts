import type { JsonConverter } from "../models/JsonConverter.js";

/** Preserve integer precision with a decimal string, never a floating-point JSON number. */
export const bigIntConverter: JsonConverter<bigint, string> = {
    serialize: (value) => value.toString(),
    deserialize: (value) => {
        if (typeof value !== "string" || !(/^-?\d+$/u).test(value)) {
            throw new TypeError("expected a decimal integer string");
        }
        return BigInt(value);
    }
};

export const urlConverter: JsonConverter<URL, string> = {
    serialize: (value) => value.href,
    deserialize: (value) => {
        if (typeof value !== "string") {
            throw new TypeError("expected an absolute URL");
        }
        return new URL(value);
    }
};

/** Entries are JSON values. No coercion of keys or values is performed. */
export const mapConverter: JsonConverter<Map<unknown, unknown>, [unknown, unknown][]> = {
    serialize: (value) => [...value.entries()],
    deserialize: (value) => {
        if (!Array.isArray(value) || !value.every((pair) => Array.isArray(pair) && pair.length === 2)) {
            throw new TypeError("expected an array of key/value pairs");
        }
        return new Map<unknown, unknown>(value);
    }
};

export const setConverter: JsonConverter<Set<unknown>, unknown[]> = {
    serialize: (value) => [...value],
    deserialize: (value) => {
        if (!Array.isArray(value)) {
            throw new TypeError("expected an array");
        }
        return new Set<unknown>(value);
    }
};
