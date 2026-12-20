import type { AcceptedTypes, DeclaredValue } from "../models/AcceptedType.js";
import { type ITypedFieldDecorator, jsonTypes } from "../core/Metadata.js";

/**
 * Defer the first type until the field is read, allowing self-references and mutually
 * dependent models. Uses the same matching rules as `@jsonProperty`.
 *
 * @param resolve - Returns one type or an array descriptor, e.g. `() => [Node]` for a list of nodes.
 * @param alternatives - Additional types tried in order after the resolved type, e.g. `null` for a nullable field.
 */
export const jsonLazyType = <Type extends AcceptedTypes, Types extends AcceptedTypes[]>(
    resolve: () => Type,
    ...alternatives: Types
): ITypedFieldDecorator<DeclaredValue<Type | Types[number]>> => jsonTypes.define(() => [resolve(), ...alternatives]);
