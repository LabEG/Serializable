/** A field converter owns validation of its wire representation. Throw to reject an input. */
export interface JsonConverter<T, Wire = unknown> {
    serialize: (value: T) => Wire;
    deserialize: (value: unknown) => T;
}
