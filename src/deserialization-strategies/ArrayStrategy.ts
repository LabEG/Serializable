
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

        if (acceptedType[0] === void 0) {
            context.deserializer.onWrongType(context.prop, "invalid type", jsonValue);
        }

        return jsonValue.map((arrayValue: unknown) => context.deserializer.deserializeProperty(
            context.prop,
            acceptedType,
            arrayValue,
            context.settings
        ));
    }

}
