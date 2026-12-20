/** How array elements contribute to FormData field names. JSON arrays are unaffected. */
export enum ArrayFormat {

    /** Repeat keys for scalars, dates and files; index objects and nested arrays (`rows[0].id`, `grid[0][1]`). Default. */
    Auto = 0,

    /** Reuse the key for every element, including object fields (`tags`, `rows.id`). */
    Repeat = 1,

    /** Include the zero-based index at each array level (`tags[0]`, `rows[1].id`). */
    Indices = 2,

    /** Append empty brackets at each array level (`tags[]`, `rows[].id`). */
    Brackets = 3
}
