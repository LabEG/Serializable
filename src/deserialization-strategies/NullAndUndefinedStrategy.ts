
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/**
 * Strategy for the null and undefined accepted types, undefined is used for deep copy operations only.
 */
export class NullAndUndefinedStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return acceptedType === null || acceptedType === void 0;
    }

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
