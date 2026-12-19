/* eslint-disable @typescript-eslint/no-invalid-void-type */

/** Models the deserializer can populate from a JSON object. */
export type ModelConstructor = new () => object;

/** A class token for instanceof checks, not permission to call its constructor. */
export type InstanceConstructor = abstract new (...args: never[]) => object;

/**
 * Type definition for accepted types in serialization and deserialization.
 */
export type AcceptedType =
    BooleanConstructor |
    DateConstructor |
    NumberConstructor |
    ObjectConstructor |
    StringConstructor |

    // Extended deserialization
    SymbolConstructor |
    ModelConstructor |
    InstanceConstructor |
    null |
    void;
// Add ArrayBufferConstructor, MapConstructor, RegExpConstructor, and many others...

type IRecursiveArray<T> = (IRecursiveArray<T> | T)[];

/**
 * Type definition for recursive arrays of accepted types.
 */
export type AcceptedTypes = AcceptedType | IRecursiveArray<AcceptedType>;
