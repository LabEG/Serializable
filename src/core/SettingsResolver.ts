import { getObjectSettings, jsonName } from "./Metadata.js";
import { SerializationSettings } from "../models/SerializationSettings.js";

export const defaults = { settings: new SerializationSettings() };

export const resolvePropertyName = (target: object, property: string, settings?: Partial<SerializationSettings>): string => {
    const explicit = jsonName.get(target, property);
    if (explicit !== void 0) {
        return explicit;
    }

    // Only undefined inherits. An explicit null disables the lower-priority strategies.
    let strategy = settings?.namingStrategy;
    if (strategy === void 0) {
        strategy = getObjectSettings(target)?.namingStrategy;
    }
    if (strategy === void 0) {
        strategy = defaults.settings.namingStrategy;
    }
    return strategy?.toJsonName(property) ?? property;
};
