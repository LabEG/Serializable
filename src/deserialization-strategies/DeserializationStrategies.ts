
import { type IDeserializationContext, type IDeserializationStrategy, NOT_MATCHED } from "./IDeserializationStrategy.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { ArrayStrategy } from "./ArrayStrategy.js";
import { ClassStrategy } from "./ClassStrategy.js";
import { DateStrategy } from "./DateStrategy.js";
import { InstanceStrategy } from "./InstanceStrategy.js";
import { NullAndUndefinedStrategy } from "./NullAndUndefinedStrategy.js";
import { PrimitiveStrategy } from "./PrimitiveStrategy.js";

/*
 * The order matters: ClassStrategy must be checked before InstanceStrategy. InstanceStrategy is applicable
 * to any class constructor and checks the value after the strategy of the type itself.
 */
const deserializationStrategies: readonly IDeserializationStrategy[] = [
    new NullAndUndefinedStrategy(),
    new PrimitiveStrategy(),
    new DateStrategy(),
    new ArrayStrategy(),
    new ClassStrategy(),
    new InstanceStrategy()
];

// Match by type identity only. Per-call settings, paths and input values are never cached.
const matches = new WeakMap<object, readonly IDeserializationStrategy[]>();
const nullish = deserializationStrategies.filter((strategy) => strategy.isApplicable(null));

/**
 * Finds the strategies that handle the accepted type of a property, in order of precedence.
 *
 * @param {AcceptedTypes} acceptedType - The accepted type of a property
 * @returns The matching strategies, empty when the type is not supported
 */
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

/** Matching has no implicit fallback: both null and undefined can be successful results. */
export const tryDeserializeValue = (types: AcceptedTypes[], value: unknown, context: IDeserializationContext): unknown => {
    for (const type of types) {
        for (const strategy of getDeserializationStrategies(type)) {
            const result = strategy.deserialize(type, value, context);
            if (result !== NOT_MATCHED) {
                return result;
            }
        }
    }
    return NOT_MATCHED;
};
