/** How fromJSON handles input errors across a model and its nested fields. */
export enum ErrorHandling {
    Ignore = 0,
    Warning = 1,
    ThrowAggregate = 2
}
