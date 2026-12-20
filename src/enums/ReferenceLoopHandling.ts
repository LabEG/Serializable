/**
 * Handles references to ancestors on the current traversal path. Shared siblings are not loops.
 * Input handling applies to live model graphs; `fromJSON` does not resolve `$ref` markers.
 */
export enum ReferenceLoopHandling {

    /** Throw `TypeError` on output; on input, skip the reference and report it through `errorHandling`. */
    Error = 0,

    /** Skip the circular field or array element in either direction without reporting an error. */
    Ignore = 1,

    /**
     * Write the ancestor path as `{ $ref: path }` in JSON or `field.$ref` in FormData.
     * On input, reuse a compatible ancestor or report an incompatible reference. Default.
     */
    Serialize = 2
}
