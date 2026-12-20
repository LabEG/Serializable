/**
 * Controls whether to omit initialized values on output or restore them for absent input keys.
 * Defaults come from a fresh instance when the model has a zero-argument constructor other
 * than `Object`. Values are compared with `Object.is`, except dates are compared by timestamp.
 */
export enum DefaultValueHandling {

    /** Write default values and leave fields unchanged when their input keys are absent. Default. */
    Include = 0,

    /** Omit fields equal to their defaults from JSON and FormData without resetting absent fields on input. */
    Ignore = 1,

    /** Restore missing input fields from the fresh instance, but keep default values on output. */
    Populate = 2,

    /** Omit default values on output and restore missing input fields from the fresh instance. */
    IgnoreAndPopulate = 3
}
