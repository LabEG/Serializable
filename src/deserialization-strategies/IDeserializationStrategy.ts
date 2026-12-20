
/* eslint-disable @typescript-eslint/no-invalid-void-type */

import type { AcceptedType, AcceptedTypes } from "../models/AcceptedType.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/** Continue matching without confusing failure with a valid `null` or `undefined` result. */
export const NOT_MATCHED: unique symbol = Symbol("ts-serializable:not-matched");

/** Leave the field unchanged or omit the array element without trying another type. */
export const SKIP_REFERENCE: unique symbol = Symbol("ts-serializable:skip-reference");

/** A built-in or model type token, not necessarily a constructor that can be called without arguments. */
export type ClassConstructor = Exclude<AcceptedType, null | void>;

/** Narrows a declaration by excluding nullish values and array descriptors. */
export const isClassConstructor = (acceptedType: AcceptedTypes): acceptedType is ClassConstructor => (
    acceptedType !== null && acceptedType !== void 0 && !Array.isArray(acceptedType)
);

/** Carries the current field or element path and delegates recursion and diagnostics to the deserializer. */
export interface IDeserializationContext {

    /** Model path including array indices, used in structured errors and warnings. */
    readonly path: string;

    /** Effective settings of the model that owns this field. */
    readonly settings?: Partial<SerializationSettings>;

    /** Continue past a failed element to collect errors at later indices. */
    readonly collectErrors?: boolean;

    /** Competing declarations at this field or at the enclosing array union. */
    readonly alternatives?: AcceptedTypes[];

    /** Per-call overrides to apply when resolving a nested model's own settings. */
    readonly options?: Partial<SerializationSettings>;

    /** Tries the candidate's element types at the indexed path, sharing the field's diagnostics. */
    readonly deserializeElement: (index: number, types: AcceptedTypes[], value: unknown) => unknown;

    /** Populates a child model or handles a cycle by reusing an ancestor or returning `SKIP_REFERENCE`. */
    readonly deserializeObject: (target: object, json: object) => object | typeof SKIP_REFERENCE;

    /** Save a diagnostic for use only if all alternatives fail. */
    readonly mismatch: (message: string) => typeof NOT_MATCHED;

}

/** Separates selection by declared type from matching a particular input value. */
export interface IDeserializationStrategy {

    /** Depends only on the declaration so the dispatcher can cache the result. */
    isApplicable: (acceptedType: AcceptedTypes) => boolean;

    /**
     * Tries one declaration without assigning the owning field.
     * @returns The converted value, `NOT_MATCHED` to keep searching, or `SKIP_REFERENCE` to omit a cycle.
     */
    deserialize: (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext) => unknown;

}
