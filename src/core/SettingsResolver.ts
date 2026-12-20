import { getObjectSettings, jsonName } from "./Metadata.js";
import { SerializationSettings } from "../models/SerializationSettings.js";

export const defaults = { settings: new SerializationSettings() };

export const resolveSettings = (
    target: object,
    overrides?: Partial<SerializationSettings>,
    inheritedOnError = defaults.settings.onError
): SerializationSettings => {
    const local = getObjectSettings(target);
    if (!local && !overrides && inheritedOnError === defaults.settings.onError) {
        return defaults.settings;
    }

    // Only the warning callback follows the containing model. Other class settings stay local.
    const result = Object.assign(new SerializationSettings(), defaults.settings, { onError: inheritedOnError });
    for (const layer of [local, overrides]) {
        if (layer) {
            for (const key of Object.keys(result) as (keyof SerializationSettings)[]) {
                if (layer[key] !== void 0) {
                    Reflect.set(result, key, layer[key]);
                }
            }
        }
    }
    return result;
};

export const resolvePropertyName = (target: object, property: string, settings = resolveSettings(target)): string => (
    jsonName.get(target, property) ?? settings.namingStrategy?.toJsonName(property) ?? property
);

/** Only opt-in default handling constructs a fresh model. Never call an own `constructor` field. */
export const initialValues = (target: object): object | undefined => {
    const constructor = Reflect.getPrototypeOf(target)?.constructor;
    if (typeof constructor !== "function" || constructor === Object || constructor.length !== 0) {
        return void 0;
    }
    return new (constructor as new () => object)();
};
