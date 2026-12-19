import { getObjectSettings, jsonName } from "./Metadata.js";
import { SerializationSettings } from "../models/SerializationSettings.js";

export const defaults = { settings: new SerializationSettings() };

export const resolvePropertyName = (target: object, property: string, settings?: Partial<SerializationSettings>): string => {
    const explicit = jsonName.get(target, property);
    if (explicit !== void 0) {
        return explicit;
    }

    // A class-level settings object currently replaces, rather than merges with, the defaults.
    const strategy = settings?.namingStrategy ?? (getObjectSettings(target) ?? defaults.settings).namingStrategy;
    return strategy?.toJsonName(property) ?? property;
};
