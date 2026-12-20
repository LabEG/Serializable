/**
 * Controls extra input keys, not missing required fields. Both the original and the
 * resolved names of enumerable own model fields count as known, even without a type decorator.
 */
export enum MissingMemberHandling {

    /** Skip unknown keys and allow partial or ambiguous objects to match the first eligible model. Default. */
    Ignore = 0,

    /** Report unknown keys through `errorHandling` and use them to rule out competing model types. */
    Error = 1
}
