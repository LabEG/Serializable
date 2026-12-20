
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { parseDate } from "../core/Dates.js";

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

        const time = jsonValue instanceof Date ? jsonValue.getTime() : parseDate(String(jsonValue), context.settings?.dateFormatHandling);
        return Number.isNaN(time) ? context.mismatch("is an invalid date") : new Date(time);
    }

}
