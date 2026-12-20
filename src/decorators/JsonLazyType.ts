import { type IJsonFieldDecorator, jsonTypes } from "../core/Metadata.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";

/** Resolve a forward reference at read time. Use `() => [Node]` for an array of nodes. */
export const jsonLazyType = (resolve: () => AcceptedTypes, ...alternatives: AcceptedTypes[]): IJsonFieldDecorator => (
    jsonTypes.define(() => [resolve(), ...alternatives])
);
