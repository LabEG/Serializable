import { type ITypedFieldDecorator, converters } from "../core/Metadata.js";
import type { JsonConverter } from "../models/JsonConverter.js";

/**
 * Use a field converter for JSON input, JSON output and FormData. It takes precedence
 * over `@jsonProperty` and `@jsonLazyType`; neither is required or retried on failure.
 * Plain input goes straight to `deserialize`. A model copy uses `deserialize(serialize(value))`.
 *
 * @param converter - Validates the input itself. Throwing on read reports a field error
 * and leaves the previous value in place; exceptions during output propagate to the caller.
 */
export const jsonConverter = <T>(converter: JsonConverter<T>): ITypedFieldDecorator<T> => converters.define({
    serialize: (value) => converter.serialize(value as T),
    deserialize: (value) => converter.deserialize(value)
});
