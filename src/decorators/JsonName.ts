import { type IJsonFieldDecorator, jsonName as nameMetadata } from "../core/Metadata.js";

/**
 * Decorator to specify a custom JSON property name for a class property.
 *
 * @param {string} jsonPropertyName - The custom JSON property name.
 */
export const jsonName = (jsonPropertyName: string): IJsonFieldDecorator => nameMetadata.define(jsonPropertyName);
