import { type IJsonFieldDecorator, jsonIgnore as ignoreMetadata } from "../core/Metadata.js";

/**
 * Exclude a field from JSON and FormData before running its output converter.
 * This is output-only: `fromJSON` can still populate the field if it declares types or a converter.
 */
export const jsonIgnore = (): IJsonFieldDecorator => ignoreMetadata.define(true);
