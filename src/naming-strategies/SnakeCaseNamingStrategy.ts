/* eslint-disable @typescript-eslint/class-methods-use-this */

import type { INamingStrategy } from "./INamingStrategy.js";

/** Maps camelCase model fields to lowercase, underscore-separated keys. */
export class SnakeCaseNamingStrategy implements INamingStrategy {

    /** Remove underscores before ASCII word characters and uppercase the following character (`first_name` becomes `firstName`). */
    public fromJsonName (name: string): string {
        return name.replace(
            /_\w/gu,
            (group: string) => group[1].toUpperCase()
        );
    }

    /** Split before each ASCII capital, including consecutive capitals (`userID` becomes `user_i_d`). */
    public toJsonName (name: string): string {
        return name
            .split(/(?=[A-Z])/u)
            .join("_")
            .toLowerCase();
    }

}
