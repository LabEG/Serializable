
/* eslint-disable @typescript-eslint/class-methods-use-this */

import {
    type IDeserializationContext,
    type IDeserializationStrategy,
    NOT_MATCHED,
    isClassConstructor
} from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import type { JsonDeserializer } from "../classes/layers/JsonDeserializer.js";
import { SerializableCore } from "../classes/layers/SerializableCore.js";
import { fromJSON } from "../functions/FromJSON.js";

/*
 * Types processed by the other strategies and the native types that can not be created from a JSON object,
 * they must not be treated as classes without the base class
 */
const typesNotToInstantiate: unknown[] = [Boolean, Date, Number, String, Symbol];

if (typeof File !== "undefined") {
    typesNotToInstantiate.push(File);
}

/**
 * Strategy for instances of Serializable subclasses and of classes without the base class.
 */
export class ClassStrategy implements IDeserializationStrategy {

    public isApplicable (acceptedType: AcceptedTypes): boolean {
        return isClassConstructor(acceptedType) &&
            (acceptedType.prototype instanceof SerializableCore || !typesNotToInstantiate.includes(acceptedType));
    }

    public deserialize (acceptedType: AcceptedTypes, jsonValue: unknown, context: IDeserializationContext): unknown {
        if (
            !isClassConstructor(acceptedType) ||
            !this.isApplicable(acceptedType) ||
            jsonValue === null ||
            jsonValue === void 0 ||
            typeof jsonValue !== "object" ||
            Array.isArray(jsonValue)
        ) {
            return NOT_MATCHED;
        }

        // eslint-disable-next-line @typescript-eslint/naming-convention
        const TypeConstructor = acceptedType as new () => JsonDeserializer;

        if (acceptedType.prototype instanceof SerializableCore) {
            return new TypeConstructor().fromJSON(jsonValue, context.settings);
        }

        // Class without Serializable base class
        return fromJSON(new TypeConstructor(), jsonValue, context.settings);
    }

}
