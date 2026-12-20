
/* eslint-disable @typescript-eslint/class-methods-use-this */

import type { AcceptedTypes, ModelConstructor } from "../models/AcceptedType.js";
import {
    type IDeserializationContext,
    type IDeserializationStrategy,
    NOT_MATCHED,
    isClassConstructor
} from "./IDeserializationStrategy.js";
import { resolvePropertyName, resolveSettings } from "../core/SettingsResolver.js";
import { MissingMemberHandling } from "../enums/MissingMemberHandling.js";

/** Built-ins with dedicated conversion rules or no meaningful empty model. */
const typesNotToInstantiate: unknown[] = [Boolean, Date, Number, Object, String, Symbol];

if (typeof File !== "undefined") {
    typesNotToInstantiate.push(File);
}

/** Only zero-argument model constructors can be populated from plain records. */
const isModelConstructor = (type: AcceptedTypes): type is ModelConstructor => (
    isClassConstructor(type) && type.length === 0 && !typesNotToInstantiate.includes(type)
);

/** In strict member mode, try the next model when this candidate would discard a supplied key. */
const acceptsKeys = (model: object, input: object, context: IDeserializationContext): boolean => {
    if (!context.alternatives || context.alternatives.filter(isModelConstructor).length < 2) {
        return true;
    }
    const settings = resolveSettings(model, context.options);
    if (settings.missingMemberHandling !== MissingMemberHandling.Error) {
        return true;
    }
    const remaining = new Set(Object.keys(input));
    for (const key of Object.keys(model)) {
        remaining.delete(key);
        remaining.delete(resolvePropertyName(model, key, settings));
    }
    return remaining.size === 0;
};

/**
 * Strategy for instances of Serializable subclasses and of classes without the base class.
 */
export class ClassStrategy implements IDeserializationStrategy {

    /** Exclude primitives and constructors that require arguments. */
    public isApplicable (acceptedType: AcceptedTypes): acceptedType is ModelConstructor {
        return isModelConstructor(acceptedType);
    }

    /** Rebuild an instance through the active deserializer, preserving paths and cycle detection. */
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
        const model = new Model();
        return jsonValue instanceof Model || acceptsKeys(model, jsonValue, context) ?
            context.deserializeObject(model, jsonValue) :
            NOT_MATCHED;
    }

}
