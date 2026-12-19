import type { AcceptedTypes } from "../models/AcceptedType.js";
import { jsonTypes } from "../core/Metadata.js";

/**
 * Decorator to specify the accepted types for a JSON property.
 * Enable `experimentalDecorators` in tsconfig.json and load `reflect-metadata` before the model.
 *
 * @param {...AcceptedTypes[]} args - The accepted types for the property.
 */
export const jsonProperty = (...args: AcceptedTypes[]): PropertyDecorator => jsonTypes.define(args);
