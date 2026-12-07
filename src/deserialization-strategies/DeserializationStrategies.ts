
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { ArrayStrategy } from "./ArrayStrategy.js";
import { ClassStrategy } from "./ClassStrategy.js";
import { DateStrategy } from "./DateStrategy.js";
import type { IDeserializationStrategy } from "./IDeserializationStrategy.js";
import { InstanceStrategy } from "./InstanceStrategy.js";
import { NullAndUndefinedStrategy } from "./NullAndUndefinedStrategy.js";
import { PrimitiveStrategy } from "./PrimitiveStrategy.js";

/*
 * The order matters: ClassStrategy must be checked before InstanceStrategy. InstanceStrategy is applicable
 * to any class constructor and checks the value after the strategy of the type itself.
 */
const createDeserializationStrategies = (): IDeserializationStrategy[] => [
    new NullAndUndefinedStrategy(),
    new PrimitiveStrategy(),
    new DateStrategy(),
    new ArrayStrategy(),
    new ClassStrategy(),
    new InstanceStrategy()
];

/*
 * The strategies are created on the first use: JsonDeserializer, ClassStrategy and FromJSON import each other
 * in a circle, all classes must be defined before the instances are created.
 */
let deserializationStrategies: readonly IDeserializationStrategy[] = [];

/**
 * Finds the strategies that handle the accepted type of a property, in order of precedence.
 *
 * @param {AcceptedTypes} acceptedType - The accepted type of a property
 * @returns {IDeserializationStrategy[]} The strategies, empty when the type is not supported
 */
export const getDeserializationStrategies = (acceptedType: AcceptedTypes): IDeserializationStrategy[] => {
    if (deserializationStrategies.length === 0) {
        deserializationStrategies = createDeserializationStrategies();
    }

    return deserializationStrategies.filter((strategy) => strategy.isApplicable(acceptedType));
};
