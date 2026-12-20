import { getObjectSettings, jsonName } from "./Metadata.js";
import { SerializationSettings } from "../models/SerializationSettings.js";

/** Shared settings that callers can replace through `Serializable.defaultSettings`. */
export const defaults = { settings: new SerializationSettings() };

/**
 * Applies defaults, inherited `onError`, model settings and per-call overrides in that order.
 * Skips `undefined` values but lets `namingStrategy: null` disable a previously configured strategy.
 */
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

/** Prefers `@jsonName` over the naming strategy and falls back to the original property name. */
export const resolvePropertyName = (target: object, property: string, settings = resolveSettings(target)): string => (
    jsonName.get(target, property) ?? settings.namingStrategy?.toJsonName(property) ?? property
);

/**
 * Creates a fresh model for default handling using the prototype's constructor, never an own `constructor` field.
 * Returns `undefined` for `Object`, missing constructors or constructors with nonzero arity.
 */
export const initialValues = (target: object): object | undefined => {
    const constructor = Reflect.getPrototypeOf(target)?.constructor;
    if (typeof constructor !== "function" || constructor === Object || constructor.length !== 0) {
        return void 0;
    }
    return new (constructor as new () => object)();
};
