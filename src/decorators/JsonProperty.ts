import type { AcceptedTypes } from "../models/AcceptedType.js";
import { jsonTypes } from "../core/Metadata.js";

/**
 * Decorator to specify the accepted types for a JSON property.
 *
 * @param {...AcceptedTypes[]} args - The accepted types for the property.
 */
export const jsonProperty = (...args: AcceptedTypes[]): PropertyDecorator => jsonTypes.define(args);
