import { DateFormatHandling } from "../enums/DateFormatHandling.js";

/** Formats a date as a UTC ISO string or as `/Date(ms)/` with milliseconds since the Unix epoch. */
export const formatDate = (date: Date, format: DateFormatHandling): string => (format === DateFormatHandling.MicrosoftDateFormat ?
    `/Date(${String(date.getTime())})/` :
    date.toISOString());

/**
 * Recognizes `/Date(ms)/` in Microsoft mode and falls back to `Date.parse` for other text.
 * @returns Milliseconds since the Unix epoch, or `NaN` for an invalid date.
 */
export const parseDate = (text: string, format?: DateFormatHandling): number => {
    if (format === DateFormatHandling.MicrosoftDateFormat) {
        const match = (/^\/Date\((?<time>-?\d+)\)\/$/u).exec(text);
        if (match?.groups) {
            return new Date(Number(match.groups.time)).getTime();
        }
    }
    return Date.parse(text);
};
