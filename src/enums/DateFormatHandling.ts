/**
 * Date representation for JSON and FormData. Both modes accept valid `Date` instances
 * and strings understood by `Date.parse` on input, not numeric timestamps.
 */
export enum DateFormatHandling {

    /** Keep `Date` objects in `toJSON`; `JSON.stringify` and FormData use UTC ISO strings for valid dates. Default. */
    IsoDateFormat = 0,

    /**
     * Write and also accept `/Date(-123)/`, where the signed integer counts milliseconds since the Unix epoch.
     * Invalid dates become `null` in JSON output and are omitted from FormData.
     */
    MicrosoftDateFormat = 1
}
