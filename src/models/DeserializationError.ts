import type { AcceptedTypes } from "./AcceptedType.js";

export const typeName = (type: AcceptedTypes): string => {
    if (Array.isArray(type)) {
        return `[${type.map(typeName).join(" | ")}]`;
    }
    return type?.name ?? String(type);
};

const actualType = (value: unknown): string => {
    if (value === null) {
        return "null";
    }
    if (Array.isArray(value)) {
        return "array";
    }
    return value instanceof Date ? "Date" : typeof value;
};

/** A model path and type information, without storing the rejected input. */
export class DeserializationError extends TypeError {

    public readonly path: string;

    public readonly reason: string;

    public readonly expectedTypes: string[];

    public readonly actualType: string;

    // eslint-disable-next-line @typescript-eslint/max-params
    public constructor (path: string, reason: string, expectedTypes: string[], value: unknown) {
        super(`${path} ${reason}`);
        this.name = "DeserializationError";
        this.path = path;
        this.reason = reason;
        this.expectedTypes = expectedTypes;
        this.actualType = actualType(value);
    }

}
