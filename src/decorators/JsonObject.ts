import type { SerializationSettings } from "../models/SerializationSettings.js";
import { defineObjectSettings } from "../core/Metadata.js";

/**
 * Set class defaults for JSON and FormData with either legacy or standard decorators.
 * Subclasses inherit the nearest settings object. Providing a new one replaces it rather
 * than merging individual options with the base class.
 *
 * @param settings - Overrides `Serializable.defaultSettings` unless a call supplies its own
 * option. Omit the argument to leave inherited settings intact.
 */
export const jsonObject = (settings?: Partial<SerializationSettings>): ClassDecorator => (target: object): void => {
    if (settings) {
        defineObjectSettings(target, settings);
    }
};
