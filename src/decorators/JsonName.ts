import { type IJsonFieldDecorator, jsonName as nameMetadata } from "../core/Metadata.js";

/**
 * Override every naming strategy for this field in JSON and FormData. On input the alias
 * wins when both keys are present; the model field name is a fallback. A name alone does
 * not enable deserialization without a type declaration or converter.
 *
 * @param jsonPropertyName - Literal key, not a path into nested JSON objects.
 */
export const jsonName = (jsonPropertyName: string): IJsonFieldDecorator => nameMetadata.define(jsonPropertyName);
