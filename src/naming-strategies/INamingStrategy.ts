/**
 * Maps individual model field names to JSON and FormData keys. An explicit `@jsonName`
 * takes precedence. Mapping starts from the model in both directions, so a strategy
 * need not be reversible.
 */
export interface INamingStrategy {

    /** Convert a wire key to a model name for direct use. `fromJSON` does not call this method. */
    fromJsonName: (name: string) => string;

    /**
     * Return the output key for a model field. `fromJSON` looks up this key first,
     * falling back to the original field name only when the key is absent.
     */
    toJsonName: (name: string) => string;

}
