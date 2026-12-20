import type { SerializationSettings } from "../models/SerializationSettings.js";
import { defineObjectSettings } from "../core/Metadata.js";

/**
 * Both decorator conventions pass the constructor first. Class settings are inherited.
 *
 * @param {Partial<SerializationSettings>} [settings] - Optional serialization settings.
 */
export const jsonObject = (settings?: Partial<SerializationSettings>): ClassDecorator => (target: object): void => {
    if (settings) {
        defineObjectSettings(target, settings);
    }
};
