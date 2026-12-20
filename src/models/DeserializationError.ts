import type { AcceptedTypes } from "./AcceptedType.js";

/** Format an expected type for diagnostics, preserving array depth and alternatives such as `[String | null]`. */
export const typeName = (type: AcceptedTypes): string => {
    if (Array.isArray(type)) {
        return `[${type.map(typeName).join(" | ")}]`;
    }
    return type?.name ?? String(type);
};

/** Distinguish dates, null and arrays from the generic `typeof` result for objects. */
const actualType = (value: unknown): string => {
    if (value === null) {
        return "null";
    }
    if (Array.isArray(value)) {
        return "array";
    }
    return value instanceof Date ? "Date" : typeof value;
};

/** An input error delivered to `onError` or included in `AggregateError.errors` without storing the rejected value. */
export class DeserializationError extends TypeError {

    /** Model field path with array indices (`items[0].unitPrice`), an unknown input key, or `$` for an invalid root. */
    public readonly path: string;

    /** Explanation without the path prefix, including the converter's error message when available. */
    public readonly reason: string;

    /** Declared alternatives, `["converter"]` for converter failures or `[]` for unknown or non-writable fields. */
    public readonly expectedTypes: string[];

    /** The input's `typeof` label, with distinct labels for `null`, `array` and `Date`. */
    public readonly actualType: string;

    /**
     * Build an error with the message `<path> <reason>`.
     *
     * @param path - Location in the model, using field names rather than their wire aliases.
     * @param reason - Description of the failed check.
     * @param expectedTypes - Display names for the accepted alternatives.
     * @param value - Rejected input, used only to derive `actualType`.
     */
    // eslint-disable-next-line @typescript-eslint/max-params
    public constructor (path: string, reason: string, expectedTypes: string[], value: unknown) {
        super(`${path} ${reason}`);
        this.name = "DeserializationError";
        this.path = path;
        this.reason = reason;
        this.expectedTypes = expectedTypes;
        this.actualType = actualType(value);
    }

}
