
/* eslint-disable @typescript-eslint/class-methods-use-this */

import type { AcceptedTypes, ModelConstructor } from "../models/AcceptedType.js";
import {
    type IDeserializationContext,
    type IDeserializationStrategy,
    NOT_MATCHED,
    isClassConstructor
} from "./IDeserializationStrategy.js";

/*
 * Types processed by the other strategies and the native types that can not be created from a JSON object,
 * they must not be treated as classes without the base class
 */
const typesNotToInstantiate: unknown[] = [Boolean, Date, Number, Object, String, Symbol];

if (typeof File !== "undefined") {
    typesNotToInstantiate.push(File);
}

/**
 * Strategy for instances of Serializable subclasses and of classes without the base class.
 */
export class ClassStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): acceptedType is ModelConstructor {
        return isClassConstructor(acceptedType) && acceptedType.length === 0 && !typesNotToInstantiate.includes(acceptedType);
    }

    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext): unknown {
        if (
            !this.isApplicable(acceptedType) ||
            jsonValue === null ||
            typeof jsonValue !== "object" ||
            Array.isArray(jsonValue)
        ) {
            return NOT_MATCHED;
        }

        // eslint-disable-next-line @typescript-eslint/naming-convention
        const Model = acceptedType;
        return context.deserializeObject(new Model(), jsonValue);
    }

}
