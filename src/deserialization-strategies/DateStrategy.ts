
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/**
 * Strategy for the Date accepted type.
 */
export class DateStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return acceptedType === Date;
    }

    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext): unknown {
        if (
            acceptedType !== Date ||
            !(typeof jsonValue === "string" || jsonValue instanceof String || jsonValue instanceof Date)
        ) {
            return NOT_MATCHED;
        }

        // 0 year, 0 month, 0 days, 0 hours, 0 minutes, 0 seconds
        let unicodeTime: number = new Date("0000-01-01T00:00:00.000").getTime();

        if (typeof jsonValue === "string") {
            unicodeTime = Date.parse(jsonValue);
        } else if (jsonValue instanceof String) {
            unicodeTime = Date.parse(String(jsonValue));
        } else if (jsonValue instanceof Date) {
            unicodeTime = jsonValue.getTime();
        }

        if (isNaN(unicodeTime)) { // Preserve invalid time
            context.deserializer.onWrongType(context.prop, "is an invalid date", jsonValue);
        }

        return new Date(unicodeTime);
    }

}
