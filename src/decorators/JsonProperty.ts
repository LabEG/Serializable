import { type IJsonFieldDecorator, jsonTypes } from "../core/Metadata.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/**
 * Decorator to specify the accepted types for a JSON property.
 * Works with legacy and standard decorators. Types are supplied explicitly.
 *
 * @param {...AcceptedTypes[]} args - The accepted types for the property.
 */
export const jsonProperty = (...args: AcceptedTypes[]): IJsonFieldDecorator => jsonTypes.define(args);
