
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/** Preserves `undefined` during model copies without treating it as JSON `null`. */
export class NullAndUndefinedStrategy implements IDeserializationStrategy {

    /** Selects only explicit `null` or `undefined` alternatives. */
    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return acceptedType === null || acceptedType === void 0;
    }

    /** Returns the exact nullish value on success and `NOT_MATCHED` otherwise. */
    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown): unknown {
        if (acceptedType === null && jsonValue === null) {
            return null;
        }

        if (acceptedType === void 0 && jsonValue === void 0) {
            return void 0;
        }

        return NOT_MATCHED;
    }

}
