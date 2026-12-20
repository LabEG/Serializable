
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/** Clones plain or null-prototype objects and treats `DataCloneError` as a mismatch. */
const copyObject = (value: unknown): unknown => {
    if (value === null || typeof value !== "object") {
        return NOT_MATCHED;
    }
    const prototype: unknown = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) {
        return NOT_MATCHED;
    }
    try {
        return structuredClone(value);
    } catch (error) {
        if (error instanceof DOMException && error.name === "DataCloneError") {
            return NOT_MATCHED;
        }
        throw error;
    }
};

/** Matches primitive values and plain objects without coercing between primitive types. */
export class PrimitiveStrategy implements IDeserializationStrategy {

    /** Handles `Boolean`, `Number`, `String` and `Object` by constructor identity. */
    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return acceptedType === Boolean || acceptedType === Number || acceptedType === String || acceptedType === Object;
    }

    /** Unboxes matching primitives and deep-clones plain objects for `Object` declarations. */
    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown): unknown {
        if (acceptedType === Boolean && (typeof jsonValue === "boolean" || jsonValue instanceof Boolean)) {
            return jsonValue.valueOf();
        }

        if (acceptedType === Number && (typeof jsonValue === "number" || jsonValue instanceof Number)) {
            return Number(jsonValue);
        }

        if (acceptedType === String && (typeof jsonValue === "string" || jsonValue instanceof String)) {
            return String(jsonValue);
        }

        return acceptedType === Object ? copyObject(jsonValue) : NOT_MATCHED;
    }

}
