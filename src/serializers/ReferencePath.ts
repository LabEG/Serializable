import { ReferenceLoopHandling } from "../enums/ReferenceLoopHandling.js";

/** Only ancestors are loops. A second visit to a sibling is an ordinary shared reference. */
export class ReferencePath {

    /** Maps active objects to their output paths, not their model field names. */
    private readonly ancestors = new WeakMap<object, string>();

    /** Make the path visible to descendants until this branch finishes or throws. */
    public visit<T> (value: object, path: string, write: () => T): T {
        this.ancestors.set(value, path);
        try {
            return write();
        } finally {
            this.ancestors.delete(value);
        }
    }

    /** Undefined means a new branch; null means omit this edge. */
    public reference (value: object, path: string, policy: ReferenceLoopHandling): string | null | undefined {
        const parent = this.ancestors.get(value);
        if (parent === void 0) {
            return void 0;
        }
        if (policy === ReferenceLoopHandling.Error) {
            throw new TypeError(`Circular reference at ${path} to ${parent}`);
        }
        return policy === ReferenceLoopHandling.Ignore ? null : parent;
    }

}
