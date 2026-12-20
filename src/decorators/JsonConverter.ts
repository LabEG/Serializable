import { type IJsonFieldDecorator, converters } from "../core/Metadata.js";
import type { JsonConverter } from "../models/JsonConverter.js";

/** Use this converter in both directions instead of the default field strategies. */
export const jsonConverter = <T>(converter: JsonConverter<T>): IJsonFieldDecorator => converters.define({
    serialize: (value) => converter.serialize(value as T),
    deserialize: (value) => converter.deserialize(value)
});
