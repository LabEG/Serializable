import type { JsonConverter } from "../models/JsonConverter.js";

/**
 * Preserves `bigint` precision with a decimal string, never a JSON number.
 * Input must contain one or more ASCII digits, optionally preceded by a minus sign.
 */
export const bigIntConverter: JsonConverter<bigint, string> = {

    /** Write the base-10 representation without a JavaScript `n` suffix. */
    serialize: (value) => value.toString(),

    /** @throws {TypeError} For non-strings, whitespace, a leading plus sign or non-decimal notation. */
    deserialize: (value) => {
        if (typeof value !== "string" || !(/^-?\d+$/u).test(value)) {
            throw new TypeError("expected a decimal integer string");
        }
        return BigInt(value);
    }
};

/**
 * Converts between a `URL` and its absolute `href`. The platform URL parser determines
 * validity; the converter does not restrict protocols or hosts.
 */
export const urlConverter: JsonConverter<URL, string> = {

    /** Return the normalized `href`, which may differ from the original spelling. */
    serialize: (value) => value.href,

    /** @throws {TypeError} If the input is not a string or cannot be parsed without a base URL. */
    deserialize: (value) => {
        if (typeof value !== "string") {
            throw new TypeError("expected an absolute URL");
        }
        return new URL(value);
    }
};

/**
 * Represents a `Map` as an array of `[key, value]` pairs. Only the array and pair shapes
 * are checked; keys and values are neither coerced nor validated against generic types.
 */
export const mapConverter: JsonConverter<Map<unknown, unknown>, [unknown, unknown][]> = {

    /** Emit entries in insertion order, preserving keys without converting them to property names. */
    serialize: (value) => [...value.entries()],

    /**
     * Build a new map using the last value for each duplicate key.
     * @throws {TypeError} If the input is not an array of two-element arrays.
     */
    deserialize: (value) => {
        if (!Array.isArray(value) || !value.every((pair) => Array.isArray(pair) && pair.length === 2)) {
            throw new TypeError("expected an array of key/value pairs");
        }
        return new Map<unknown, unknown>(value);
    }
};

/** Converts a `Set` to and from an array without validating or cloning individual elements. */
export const setConverter: JsonConverter<Set<unknown>, unknown[]> = {

    /** Emit elements in insertion order. */
    serialize: (value) => [...value],

    /**
     * Build a new set, dropping duplicates according to native `Set` equality.
     * @throws {TypeError} If the input is not an array.
     */
    deserialize: (value) => {
        if (!Array.isArray(value)) {
            throw new TypeError("expected an array");
        }
        return new Set<unknown>(value);
    }
};
