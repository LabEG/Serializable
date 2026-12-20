
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { parseDate } from "../core/Dates.js";

/** Creates fresh dates from strings or existing dates, not numeric timestamps. */
export class DateStrategy implements IDeserializationStrategy {

    /** Matches the built-in `Date` constructor, not subclasses. */
    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return acceptedType === Date;
    }

    /** Uses the model's date format for text and records a mismatch for invalid dates. */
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
