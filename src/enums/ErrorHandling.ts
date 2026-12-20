/** The root model's policy for input errors throughout a `fromJSON` call, including nested models. */
export enum ErrorHandling {

    /** Keep processing valid fields without calling `onError`, logging or collecting input errors. */
    Ignore = 0,

    /** Send each reported error to `onError` or, if absent, to `console.warn` when allowed by `logLevel`. Default. */
    Warning = 1,

    /** Throw one `AggregateError` containing the `DeserializationError` instances after applying valid updates. */
    ThrowAggregate = 2
}
