import { ArrayFormat } from "../enums/ArrayFormat.js";
import { ReferencePath } from "./ReferencePath.js";
import { SerializationSettings } from "../models/SerializationSettings.js";
import { formatDate } from "../core/Dates.js";
import { resolveSettings } from "../core/SettingsResolver.js";
import { serializableEntries } from "./SerializableEntries.js";

/** Returns `false` rather than throwing when the runtime has no global `File` constructor. */
const isFile = (value: unknown): value is File => typeof File !== "undefined" && value instanceof File;

/** Uses `name[]` for brackets, `name` for repeated keys and `name[index]` otherwise. */
const arrayKey = (name: string, index: number, format: ArrayFormat): string => {
    if (format === ArrayFormat.Brackets) {
        return `${name}[]`;
    }
    return format === ArrayFormat.Repeat ? name : `${name}[${String(index)}]`;
};

/** Flattens nested models into dotted form fields while preserving file uploads. */
export class FormDataSerializer {

    /** Destination shared by all branches and successive calls to `serialize`. */
    private readonly form: FormData;

    /** Per-call overrides applied to each model's own settings. */
    private readonly options?: Partial<SerializationSettings>;

    /** Tracks active ancestors so shared siblings are not mistaken for cycles. */
    private readonly references = new ReferencePath();

    /** Reuses an existing form without clearing it, or creates a new one if omitted. */
    public constructor (form: FormData = new FormData(), options?: Partial<SerializationSettings>) {
        this.form = form;
        this.options = options;
    }

    /** Appends the model's fields under an optional dotted prefix and returns the same form. */
    public serialize (target: object, prefix = ""): FormData {
        const settings = resolveSettings(target, this.options);
        this.references.visit(target, prefix || "$", () => {
            for (const [key, value] of serializableEntries(target, settings)) {
                this.appendValue(prefix === "" ? key : `${prefix}.${key}`, value, settings);
            }
        });
        return this.form;
    }

    /** In auto mode, repeats keys for scalars, dates and files but indexes objects and nested arrays. */
    private appendArray (name: string, values: readonly unknown[], settings: SerializationSettings): void {
        for (const [index, value] of values.entries()) {
            const scalar = typeof value !== "object" || value instanceof Date || isFile(value);
            const format = scalar && settings.arrayFormat === ArrayFormat.Auto ? ArrayFormat.Repeat : settings.arrayFormat;
            const child = Array.isArray(value) && settings.arrayFormat === ArrayFormat.Auto ?
                Object.assign(new SerializationSettings(), settings, { arrayFormat: ArrayFormat.Indices }) :
                settings;
            this.appendValue(arrayKey(name, index, format), value, child);
        }
    }

    /** Skips nullish values and applies the loop policy before descending or writing a `.$ref` field. */
    private appendValue (name: string, value: unknown, settings: SerializationSettings): void {
        if (value === null || value === void 0) {
            return;
        }
        if (isFile(value) || value instanceof Date || typeof value !== "object") {
            this.appendField(name, value, settings);
            return;
        }
        const reference = this.references.reference(value, name, settings.referenceLoopHandling);
        if (typeof reference === "string") {
            this.form.append(`${name}.$ref`, reference);
        } else if (reference === void 0) {
            this.appendObject(name, value, settings);
        }
    }

    /** Keeps the containing model's settings for arrays but resolves nested models independently. */
    private appendObject (name: string, value: object, settings: SerializationSettings): void {
        if (Array.isArray(value)) {
            this.references.visit(value, name, () => {
                this.appendArray(name, value, settings);
            });
        } else {
            this.serialize(value, name);
        }
    }

    /** Keeps files intact, formats valid dates, omits invalid dates and stringifies other scalars. */
    private appendField (name: string, value: unknown, settings: SerializationSettings): void {
        if (isFile(value)) {
            this.form.append(name, value);
        } else if (value instanceof Date) {
            if (Number.isFinite(value.getTime())) {
                this.form.append(name, formatDate(value, settings.dateFormatHandling));
            }
        } else {
            this.form.append(name, String(value));
        }
    }

}
