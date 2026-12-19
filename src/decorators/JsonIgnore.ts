import { jsonIgnore as ignoreMetadata } from "../core/Metadata.js";

/**
 * Decorator to mark a property to be ignored during serialization.
 */
export const jsonIgnore = (): PropertyDecorator => ignoreMetadata.define(true);
