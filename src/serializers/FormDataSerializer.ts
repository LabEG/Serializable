import { type PropertyNameResolver, serializableEntries } from "./SerializableEntries.js";

const isFile = (value: unknown): value is File => typeof File !== "undefined" && value instanceof File;

export class FormDataSerializer {

    private readonly form: FormData;

    private readonly nameOf: PropertyNameResolver;

    public constructor (nameOf: PropertyNameResolver, form: FormData = new FormData()) {
        this.nameOf = nameOf;
        this.form = form;
    }

    public serialize (target: object, prefix = ""): FormData {
        for (const [key, value] of serializableEntries(target, this.nameOf)) {
            this.appendValue(prefix === "" ? key : `${prefix}.${key}`, value);
        }
        return this.form;
    }

    private appendArray (name: string, values: readonly unknown[], nested: boolean): void {
        for (const [index, value] of values.entries()) {
            // Repeat keys for flat scalar arrays, but retain every dimension of a nested array.
            const indexed = nested || (typeof value === "object" && !(value instanceof Date) && !isFile(value));
            this.appendValue(indexed ? `${name}[${String(index)}]` : name, value, true);
        }
    }

    private appendValue (name: string, value: unknown, inArray = false): void {
        if (value === null || value === void 0) {
            return;
        }
        if (Array.isArray(value)) {
            this.appendArray(name, value, inArray);
        } else if (isFile(value) || value instanceof Date || typeof value !== "object") {
            this.appendField(name, value);
        } else {
            this.serialize(value, name);
        }
    }

    private appendField (name: string, value: unknown): void {
        if (isFile(value)) {
            this.form.append(name, value);
        } else if (value instanceof Date) {
            if (Number.isFinite(value.getTime())) {
                this.form.append(name, value.toISOString());
            }
        } else {
            this.form.append(name, String(value));
        }
    }

}
