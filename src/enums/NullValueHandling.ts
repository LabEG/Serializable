/**
 * Controls `null` field values before conversion, not `undefined` or individual array elements.
 * FormData always skips `null` and `undefined` values after conversion.
 */
export enum NullValueHandling {

    /** Keep nulls in JSON and pass them to the declared types or converter for validation on input. Default. */
    Include = 0,

    /** Omit null fields on output and leave the current value unchanged for an explicit null on input. */
    Ignore = 1
}
