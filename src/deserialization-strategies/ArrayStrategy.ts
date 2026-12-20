
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED, SKIP_REFERENCE } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/** Expose competing element types without changing which whole-array candidate is being tried. */
export const elementAlternatives = (types: AcceptedTypes[]): AcceptedTypes[] | undefined => {
    if (types.length < 2) {
        return void 0;
    }
    const arrays = types.filter(Array.isArray);
    return arrays.length > 1 ? arrays.flat() : void 0;
};

/** Tries one array declaration at a time, using its element types at every index. */
export class ArrayStrategy implements IDeserializationStrategy {

    /** Recognizes lists of element types, including nested array declarations. */
    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return Array.isArray(acceptedType);
    }

    /** Requires array input and records a mismatch if the declaration has no element types. */
    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext): unknown {
        if (!Array.isArray(acceptedType) || !Array.isArray(jsonValue)) {
            return NOT_MATCHED;
        }

        if (acceptedType.length === 0) {
            return context.mismatch("invalid type");
        }

        return this.readElements(acceptedType, jsonValue, context);
    }

    /**
     * Omits skipped references but rejects the entire array on any element mismatch.
     * Aggregate mode continues checking later indices for additional errors.
     */
    private readElements (types: AcceptedTypes[], values: unknown[], context: IDeserializationContext): unknown {
        const result: unknown[] = [];
        let invalid = false;
        for (const [index, value] of values.entries()) {
            const element = context.deserializeElement(index, types, value);
            if (element === NOT_MATCHED) {
                if (context.collectErrors !== true) {
                    return NOT_MATCHED;
                }
                invalid = true;
            } else if (element !== SKIP_REFERENCE) {
                result.push(element);
            }
        }
        return invalid ? NOT_MATCHED : result;
    }

}
