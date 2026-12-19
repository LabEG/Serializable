import { type PropertyNameResolver, serializableEntries } from "./SerializableEntries.js";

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

    private appendArray (name: string, values: readonly unknown[]): void {
        for (const [index, value] of values.entries()) {
            this.appendValue(name, value, index);
        }
    }

    private appendValue (name: string, value: unknown, index?: number): void {
        if (value === null) {
            return;
        }
        if (Array.isArray(value)) {
            this.appendArray(name, value);
        } else if (value instanceof File || value instanceof Date || typeof value !== "object") {
            this.appendField(name, value);
        } else {
            // Only object elements use indices. Scalar values repeat the same field name.
            this.serialize(value, index === void 0 ? name : `${name}[${String(index)}]`);
        }
    }

    private appendField (name: string, value: unknown): void {
        if (value instanceof File) {
            this.form.append(name, value);
        } else {
            this.form.append(name, value instanceof Date ? value.toISOString() : String(value));
        }
    }

}
