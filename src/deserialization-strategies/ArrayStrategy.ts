
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/**
 * Strategy for the array accepted type, every element is deserialized by the type of the array.
 */
export class ArrayStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return Array.isArray(acceptedType);
    }

    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext): unknown {
        if (!Array.isArray(acceptedType) || !Array.isArray(jsonValue)) {
            return NOT_MATCHED;
        }

        if (acceptedType.length === 0) {
            return context.mismatch("invalid type");
        }

        const result: unknown[] = [];
        for (const [index, value] of jsonValue.entries()) {
            result[index] = context.deserializeElement(index, acceptedType, value);
            if (result[index] === NOT_MATCHED) {
                return NOT_MATCHED;
            }
        }
        return result;
    }

}
