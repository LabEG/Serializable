import { ArrayFormat } from "../enums/ArrayFormat.js";
import { ReferencePath } from "./ReferencePath.js";
import { SerializationSettings } from "../models/SerializationSettings.js";
import { formatDate } from "../core/Dates.js";
import { resolveSettings } from "../core/SettingsResolver.js";
import { serializableEntries } from "./SerializableEntries.js";

const isFile = (value: unknown): value is File => typeof File !== "undefined" && value instanceof File;

const arrayKey = (name: string, index: number, format: ArrayFormat): string => {
    if (format === ArrayFormat.Brackets) {
        return `${name}[]`;
    }
    return format === ArrayFormat.Repeat ? name : `${name}[${String(index)}]`;
};

export class FormDataSerializer {

    private readonly form: FormData;

    private readonly options?: Partial<SerializationSettings>;

    private readonly references = new ReferencePath();

    public constructor (form: FormData = new FormData(), options?: Partial<SerializationSettings>) {
        this.form = form;
        this.options = options;
    }

    public serialize (target: object, prefix = ""): FormData {
        const settings = resolveSettings(target, this.options);
        this.references.visit(target, prefix || "$", () => {
            for (const [key, value] of serializableEntries(target, settings)) {
                this.appendValue(prefix === "" ? key : `${prefix}.${key}`, value, settings);
            }
        });
        return this.form;
    }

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

    private appendObject (name: string, value: object, settings: SerializationSettings): void {
        if (Array.isArray(value)) {
            this.references.visit(value, name, () => {
                this.appendArray(name, value, settings);
            });
        } else {
            this.serialize(value, name);
        }
    }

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
