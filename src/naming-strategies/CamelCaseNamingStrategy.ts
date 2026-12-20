/* eslint-disable @typescript-eslint/class-methods-use-this */

import type { INamingStrategy } from "./INamingStrategy.js";

/** Maps PascalCase model fields to camelCase keys by changing only the first character. */
export class CamelCaseNamingStrategy implements INamingStrategy {

    /** Uppercase the initial character of a key (`firstName` becomes `FirstName`). */
    public fromJsonName (name: string): string {
        return name.slice(0, 1).toUpperCase() + name.slice(1, name.length);
    }

    /** Lowercase the initial character without normalizing acronyms (`URLValue` becomes `uRLValue`). */
    public toJsonName (name: string): string {
        return name.slice(0, 1).toLowerCase() + name.slice(1, name.length);
    }

}
