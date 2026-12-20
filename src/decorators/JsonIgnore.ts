import { type IJsonFieldDecorator, jsonIgnore as ignoreMetadata } from "../core/Metadata.js";

/**
 * Decorator to mark a property to be ignored during serialization.
 */
export const jsonIgnore = (): IJsonFieldDecorator => ignoreMetadata.define(true);
