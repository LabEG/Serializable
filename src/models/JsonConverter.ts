/**
 * Replaces the built-in type checks for a field. Plain input goes directly to `deserialize`;
 * copying a model instance passes the field through `serialize` and then `deserialize`.
 *
 * @template T - Value stored on the model.
 * @template Wire - Representation produced for JSON and FormData, defaulting to `unknown`.
 */
export interface JsonConverter<T, Wire = unknown> {

    /** Produce a value for the output serializer to traverse. Exceptions propagate during output. */
    serialize: (value: T) => Wire;

    /** Validate untrusted input and return the value to assign. Throw to report a field error and retain the previous value. */
    deserialize: (value: unknown) => T;
}
