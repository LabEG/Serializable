
import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import { InstanceStrategy, preferredInstanceType } from "./InstanceStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { ArrayStrategy } from "./ArrayStrategy.js";
import { ClassStrategy } from "./ClassStrategy.js";
import { DateStrategy } from "./DateStrategy.js";
import { NullAndUndefinedStrategy } from "./NullAndUndefinedStrategy.js";
import { PrimitiveStrategy } from "./PrimitiveStrategy.js";

/** Try model construction before the general instance check for the same constructor. */
const deserializationStrategies: readonly IDeserializationStrategy[] = [
    new NullAndUndefinedStrategy(),
    new PrimitiveStrategy(),
    new DateStrategy(),
    new ArrayStrategy(),
    new ClassStrategy(),
    new InstanceStrategy()
];

/** Caches strategies by declaration identity, never by input value, path or settings. */
const matches = new WeakMap<object, readonly IDeserializationStrategy[]>();

/** `null` and `undefined` share a strategy list because neither can be a WeakMap key. */
const nullish = deserializationStrategies.filter((strategy) => strategy.isApplicable(null));

/** Returns matching strategies in precedence order, or an empty list for an unsupported declaration. */
export const getDeserializationStrategies = (acceptedType: AcceptedTypes): readonly IDeserializationStrategy[] => {
    if (acceptedType === null || acceptedType === void 0) {
        return nullish;
    }
    let strategies = matches.get(acceptedType);
    if (strategies === void 0) {
        strategies = deserializationStrategies.filter((strategy) => strategy.isApplicable(acceptedType));
        matches.set(acceptedType, strategies);
    }
    return strategies;
};

/** For live instances narrow candidates before both construction and instanceof fallback. */
export const tryDeserializeValue = (types: AcceptedTypes[], value: unknown, context: IDeserializationContext): unknown => {
    const preferred = context.alternatives && value !== null && typeof value === "object" && !Array.isArray(value) ?
        preferredInstanceType(context.alternatives, value) :
        void 0;
    const candidates = preferred === void 0 ? types : types.filter((type) => type === preferred);
    for (const type of candidates) {
        for (const strategy of getDeserializationStrategies(type)) {
            const result = strategy.deserialize(type, value, context);
            if (result !== NOT_MATCHED) {
                return result;
            }
        }
    }
    return NOT_MATCHED;
};
