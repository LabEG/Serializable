// Experimental preload for the fixed-shape benchmark only. Not part of the library or npm package.
import { jsonIgnore, jsonName, jsonTypes } from "../dist/core/Metadata.js";

for (const metadata of [jsonIgnore, jsonName, jsonTypes]) {
    const cache = new WeakMap();
    const read = metadata.get;
    metadata.get = (target, key) => {
        const prototype = Reflect.getPrototypeOf(target);
        if (prototype === null) {
            return read(target, key);
        }
        let fields = cache.get(prototype);
        if (!fields) {
            fields = new Map();
            cache.set(prototype, fields);
        }
        if (!fields.has(key)) {
            fields.set(key, read(target, key));
        }
        return fields.get(key);
    };
}
