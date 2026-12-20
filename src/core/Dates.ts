import { DateFormatHandling } from "../enums/DateFormatHandling.js";

export const formatDate = (date: Date, format: DateFormatHandling): string => (format === DateFormatHandling.MicrosoftDateFormat ?
    `/Date(${String(date.getTime())})/` :
    date.toISOString());

export const parseDate = (text: string, format?: DateFormatHandling): number => {
    if (format === DateFormatHandling.MicrosoftDateFormat) {
        const match = (/^\/Date\((?<time>-?\d+)\)\/$/u).exec(text);
        if (match?.groups) {
            return new Date(Number(match.groups.time)).getTime();
        }
    }
    return Date.parse(text);
};
