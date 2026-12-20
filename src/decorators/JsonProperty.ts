import type { AcceptedTypes, DeclaredValue } from "../models/AcceptedType.js";
import { type ITypedFieldDecorator, jsonTypes } from "../core/Metadata.js";

/**
 * Declare input types for an enumerable own field. Legacy and standard decorators both
 * require explicit types; design metadata is not inferred. Output does not require this decorator.
 * TypeScript checks for overlap with a visible field type, not exact equality of all alternatives.
 *
 * @param args - Alternatives tried in order. `[Number, String]` allows mixed array elements;
 * `[Number], [String]` tries two whole-array alternatives. Include `null` to accept a null value.
 * If no alternative matches, `fromJSON` reports the mismatch and retains the previous field value.
 */
export const jsonProperty = <Types extends AcceptedTypes[]>(...args: Types): ITypedFieldDecorator<DeclaredValue<Types[number]>> => (
    jsonTypes.define(args)
);
