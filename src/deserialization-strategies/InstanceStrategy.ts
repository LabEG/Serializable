
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationStrategy, NOT_MATCHED, isClassConstructor } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/** Prefer a declared exact runtime type, then a compatible base. Plain records still use declaration order. */
export const preferredInstanceType = (types: AcceptedTypes[], value: object): AcceptedTypes => {
    const prototype = Reflect.getPrototypeOf(value);
    if (prototype === null || prototype === Object.prototype) {
        return void 0;
    }
    const exact = types.find((type) => isClassConstructor(type) && type.prototype === prototype);
    return exact ?? types.find((type) => type !== Object && isClassConstructor(type) && value instanceof type);
};

/**
 * Strategy for values that are already instances of the accepted class, for parsing from other class instances.
 */
export class InstanceStrategy implements IDeserializationStrategy {

    /** Exclude dates and records whose dedicated strategies must validate or copy the value. */
    public isApplicable (acceptedType: AcceptedTypes): boolean {
        // Do not bypass date validation or the plain-object copy policy via instanceof.
        return isClassConstructor(acceptedType) && acceptedType !== Date && acceptedType !== Object;
    }

    /** Retain the identity of compatible objects that cannot be rebuilt, such as files. */
    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown): unknown {
        if (!isClassConstructor(acceptedType) || !(jsonValue instanceof acceptedType)) {
            return NOT_MATCHED;
        }

        return jsonValue;
    }

}
