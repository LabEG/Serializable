/* eslint-disable @typescript-eslint/no-invalid-void-type */

/** A model that `fromJSON` can construct without arguments and populate from a non-array object. */
export type ModelConstructor = new () => object;

/** A token for `instanceof` checks, including classes that require arguments and cannot be built from JSON. */
export type InstanceConstructor = abstract new (...args: never[]) => object;

/**
 * One non-array alternative for `@jsonProperty` or `@jsonLazyType`.
 * `Boolean`, `Number` and `String` accept matching primitives and their boxed forms without
 * cross-type coercion. `Date` copies valid dates or parses strings. `Object` uses `structuredClone`
 * on plain objects (including those with a null prototype), not arrays or class instances.
 *
 * Zero-argument models are populated recursively. Other class tokens can match existing
 * instances by reference. `null` and `undefined` match only their respective explicit values,
 * not an absent key.
 */
export type AcceptedType =
    BooleanConstructor |
    DateConstructor |
    NumberConstructor |
    ObjectConstructor |
    StringConstructor |

    SymbolConstructor |
    ModelConstructor |
    InstanceConstructor |
    null |
    void;

/** Each level describes alternatives for one element, not positional tuple entries. */
type IRecursiveArray<T> = (IRecursiveArray<T> | T)[];

/**
 * A single alternative or a nonempty list of element alternatives for an array.
 * `@jsonProperty([Number, String])` accepts mixed elements; `@jsonProperty([Number], [String])`
 * requires one alternative to match the entire array. Nest lists for additional dimensions.
 */
export type AcceptedTypes = AcceptedType | IRecursiveArray<AcceptedType>;

/** Approximate the field values of explicitly declared type tokens. Dynamic declarations stay unconstrained. */
export type DeclaredValue<T> = AcceptedTypes extends T ? unknown :
    T extends StringConstructor ? string :
    T extends NumberConstructor ? number :
    T extends BooleanConstructor ? boolean :
    T extends DateConstructor ? Date :
    T extends ObjectConstructor ? object :
    T extends SymbolConstructor ? symbol :
    T extends InstanceConstructor ? InstanceType<T> :
    T extends (infer Element)[] ? DeclaredValue<Element>[] : T;
