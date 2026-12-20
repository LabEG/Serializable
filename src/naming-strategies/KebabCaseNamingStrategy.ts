/* eslint-disable @typescript-eslint/class-methods-use-this */

import type { INamingStrategy } from "./INamingStrategy.js";

/** Maps camelCase model fields to lowercase, hyphen-separated keys. */
export class KebabCaseNamingStrategy implements INamingStrategy {

    /** Remove hyphens before ASCII word characters and uppercase the following character (`first-name` becomes `firstName`). */
    public fromJsonName (name: string): string {
        return name.replace(
            /-\w/gu,
            (group: string) => group[1].toUpperCase()
        );
    }

    /** Split before each ASCII capital, including consecutive capitals (`userID` becomes `user-i-d`). */
    public toJsonName (name: string): string {
        return name
            .split(/(?=[A-Z])/u)
            .join("-")
            .toLowerCase();
    }

}
