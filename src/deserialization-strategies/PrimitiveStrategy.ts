
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/**
 * Strategy for the Boolean, Number, String and Object accepted types.
 */
export class PrimitiveStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return acceptedType === Boolean || acceptedType === Number || acceptedType === String || acceptedType === Object;
    }

    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown): unknown {
        if (acceptedType === Boolean && (typeof jsonValue === "boolean" || jsonValue instanceof Boolean)) {
            return Boolean(jsonValue);
        }

        if (acceptedType === Number && (typeof jsonValue === "number" || jsonValue instanceof Number)) {
            return Number(jsonValue);
        }

        if (acceptedType === String && (typeof jsonValue === "string" || jsonValue instanceof String)) {
            return String(jsonValue);
        }

        // Any object, including null and arrays, is accepted
        if (acceptedType === Object && typeof jsonValue === "object") {
            return Object(jsonValue);
        }

        return NOT_MATCHED;
    }

}
