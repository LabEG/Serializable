/* eslint-disable @typescript-eslint/class-methods-use-this */

import type { INamingStrategy } from "./INamingStrategy.js";

/** Maps camelCase model fields to PascalCase keys by changing only the first character. */
export class PascalCaseNamingStrategy implements INamingStrategy {

    /** Lowercase the initial character of a key (`FirstName` becomes `firstName`). */
    public fromJsonName (name: string): string {
        return name.slice(0, 1).toLowerCase() + name.slice(1, name.length);
    }

    /** Uppercase the initial character without changing separators (`first_name` becomes `First_name`). */
    public toJsonName (name: string): string {
        return name.slice(0, 1).toUpperCase() + name.slice(1, name.length);
    }

}
