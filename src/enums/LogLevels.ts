/**
 * Minimum severity for built-in console logging. The deserializer currently emits only
 * warnings. This threshold never filters `onError` callbacks or aggregate errors.
 */
export enum LogLevels {

    /** Allow all severities, including input warnings. */
    Trace = 0,

    /** Exclude trace messages but allow input warnings. */
    Debug = 1,

    /** Allow informational messages and above, including input warnings. */
    Information = 2,

    /** Default threshold and the highest one that still allows `fromJSON` warnings. */
    Warning = 3,

    /** Suppress input warnings without turning them into exceptions. */
    Error = 4,

    /** Allow only critical messages, so input warnings are silent. */
    Critical = 5,

    /** Disable built-in console logging even in `ErrorHandling.Warning` mode. */
    None = 6
}
