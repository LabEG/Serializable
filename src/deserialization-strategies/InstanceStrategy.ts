
/* eslint-disable @typescript-eslint/class-methods-use-this */

import { type IDeserializationStrategy, NOT_MATCHED, isClassConstructor } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/**
 * Strategy for values that are already instances of the accepted class, for parsing from other class instances.
 */
export class InstanceStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): boolean {
        // Do not bypass date validation or the plain-object copy policy via instanceof.
        return isClassConstructor(acceptedType) && acceptedType !== Date && acceptedType !== Object;
    }

    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown): unknown {
        if (!isClassConstructor(acceptedType) || !(jsonValue instanceof acceptedType)) {
            return NOT_MATCHED;
        }

        return jsonValue;
    }

}
