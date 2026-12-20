import { converters, jsonTypes } from "../core/Metadata.js";
import { initialValues, resolvePropertyName } from "../core/SettingsResolver.js";
import type { AcceptedTypes } from "../models/AcceptedType.js";
import { DefaultValueHandling } from "../enums/DefaultValueHandling.js";
import type { JsonConverter } from "../models/JsonConverter.js";
import { MissingMemberHandling } from "../enums/MissingMemberHandling.js";
import { NullValueHandling } from "../enums/NullValueHandling.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/** Local settings and per-call overrides are kept separate so child classes can supply defaults. */
export interface IModelContext {

    /** Destination instance, never the incoming JSON record. */
    readonly target: object;

    /** Model path before adding this object's fields. */
    readonly path: string;

    /** Explicit options inherited by each nested model. */
    readonly options?: Partial<SerializationSettings>;

    /** Settings resolved for this particular model. */
    readonly settings: SerializationSettings;
}

/** The owner and original property remain fixed when descending into array elements. */
export interface IField extends IModelContext {

    /** Property to assign when the whole value succeeds. */
    readonly prop: string;

    /** Competing element types of a whole-array union. */
    readonly arrayAlternatives?: AcceptedTypes[];
}

/** One action per field: an absent value is distinct from an explicitly supplied undefined. */
export type FieldInput =
    { kind: "missing"; value: unknown } |
    { kind: "unknown"; value: unknown } |
    { kind: "converted"; value: unknown; converter: JsonConverter<unknown> } |
    { kind: "typed"; value: unknown; types: AcceptedTypes[] };

/** Construct paths with model names rather than their wire aliases. */
const fieldOf = (context: IModelContext, prop: string): IField => ({
    ...context,
    prop,
    path: context.path === "" ? prop : `${context.path}.${prop}`
});

/** Encoded objects may contain references to the original collection's mutable entries. */
const copyWireValue = (source: object, key: string, value: unknown): unknown => {
    const converter = converters.get(source, key);
    if (!converter) {
        return value;
    }
    const wire = converter.serialize(value);
    return wire !== null && typeof wire === "object" ? structuredClone(wire) : wire;
};

/** Resolve the input representation only for present, decorated fields. */
const fieldInput = (field: IField, json: object, key: string): FieldInput | undefined => {
    const converter = converters.get(field.target, field.prop);
    const types = jsonTypes.get(field.target, field.prop);
    if (!converter && !types) {
        return void 0;
    }
    const value: unknown = Reflect.get(json, key);
    if (value === null && field.settings.nullValueHandling === NullValueHandling.Ignore) {
        return void 0;
    }
    if (converter) {
        return { kind: "converted", converter, value: copyWireValue(json, key, value) };
    }
    return { kind: "typed", value, types: typeof types === "function" ? types() : types ?? [] };
};

/** Resolve aliases before original keys. Only Populate modes reset absent decorated properties. */
const readField = (field: IField, json: object, source: { name: string; defaults?: object }): FieldInput | undefined => {
    const { target, prop } = field;
    const key = Object.hasOwn(json, source.name) ? source.name : prop;
    if (Object.hasOwn(json, key)) {
        return fieldInput(field, json, key);
    }
    if (source.defaults && Object.hasOwn(source.defaults, prop) && (converters.get(target, prop) || jsonTypes.get(target, prop))) {
        return { kind: "missing", value: Reflect.get(source.defaults, prop) };
    }
    return void 0;
};

/** Visit fields in declaration order, then report unknown keys without attempting to assign them. */
export const readFields = (context: IModelContext, json: object, visit: (field: IField, input: FieldInput) => void): void => {
    const { target, settings } = context;
    const extra = settings.missingMemberHandling === MissingMemberHandling.Error ? new Set(Object.keys(json)) : null;
    const reset = settings.defaultValueHandling === DefaultValueHandling.Populate ||
        settings.defaultValueHandling === DefaultValueHandling.IgnoreAndPopulate;
    const defaults = reset ? initialValues(target) : void 0;
    Object.keys(target).forEach((prop) => {
        const name = resolvePropertyName(target, prop, settings);
        extra?.delete(name);
        extra?.delete(prop);
        const field = fieldOf(context, prop);
        const input = readField(field, json, { name, defaults });
        if (input) {
            visit(field, input);
        }
    });
    extra?.forEach((prop) => {
        visit(fieldOf(context, prop), { kind: "unknown", value: Reflect.get(json, prop) });
    });
};
