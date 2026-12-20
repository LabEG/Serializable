
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED, SKIP_REFERENCE } from "./IDeserializationStrategy.js";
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

        return this.readElements(acceptedType, jsonValue, context);
    }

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
