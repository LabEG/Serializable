
/* eslint-disable @typescript-eslint/no-invalid-void-type */

import type { AcceptedType, AcceptedTypes } from "../models/AcceptedType.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/*
 * Returned by a strategy when the JSON value does not match the accepted type, the next accepted type must be checked
 */
export const NOT_MATCHED: unique symbol = Symbol("ts-serializable:not-matched");
export const SKIP_REFERENCE: unique symbol = Symbol("ts-serializable:skip-reference");

/**
 * Constructor of a class, any accepted type except null, undefined and arrays.
 */
export type ClassConstructor = Exclude<AcceptedType, null | void>;

/**
 * Checks that the accepted type is a class constructor.
 *
 * @param {AcceptedTypes} acceptedType - The accepted type of a property
 * @returns {boolean} True when the accepted type is a class constructor
 */
export const isClassConstructor = (acceptedType: AcceptedTypes): acceptedType is ClassConstructor => (
    acceptedType !== null && acceptedType !== void 0 && !Array.isArray(acceptedType)
);

/**
 * Data of the property being deserialized, used by the strategies for error handling and for nested values.
 */
export interface IDeserializationContext {

    /** Model path including array indices, used in structured errors and warnings. */
    readonly path: string;
    readonly settings?: Partial<SerializationSettings>;
    readonly collectErrors?: boolean;
    readonly deserializeElement: (index: number, types: AcceptedTypes[], value: unknown) => unknown;
    readonly deserializeObject: (target: object, json: object) => object | typeof SKIP_REFERENCE;

    /** Save a diagnostic for use only if all alternatives fail. */
    readonly mismatch: (message: string) => typeof NOT_MATCHED;

}

/**
 * Strategy of deserialization of a JSON value for one of the accepted types of a property.
 */
export interface IDeserializationStrategy {

    /**
     * Checks that the strategy handles the accepted type.
     */
    isApplicable: (acceptedType: AcceptedTypes) => boolean;

    /**
     * Deserializes the JSON value for the accepted type.
     *
     * @param {AcceptedTypes} acceptedType - The accepted type of a property
     * @param {unknown} jsonValue - The JSON value to deserialize
     * @param {IDeserializationContext} context - Data of the property being deserialized
     * @returns {unknown} The deserialized value or NOT_MATCHED when the value does not match the accepted type
     */
    deserialize: (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext) => unknown;

}
