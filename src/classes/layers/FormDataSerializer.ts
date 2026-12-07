
/* eslint-disable no-prototype-builtins */

import { JsonSerializer } from "./JsonSerializer.js";
import { SerializableCore } from "./SerializableCore.js";

/**
 * Layer of the Serializable inheritance chain that serializes instances to FormData.
 *
 * @abstract
 * @class FormDataSerializer
 */
export abstract class FormDataSerializer extends JsonSerializer {

    /**
     * Serializes the current instance to FormData format, suitable for multipart/form-data requests.
     * This is particularly useful for AJAX form submissions that include file uploads.
     * Unlike JSON serialization with base64-encoded files, FormData provides better performance
     * and avoids UI freezing when handling large files.
     *
     * @param {string} [formPrefix] - Optional prefix to prepend to all form field names
     * @param {FormData} [formData] - Optional existing FormData instance to append to
     * @returns {FormData} A FormData instance containing the serialized data
     * @memberof FormDataSerializer
     * @example
     * ```typescript
     * const user = new User();
     * user.name = "John";
     * user.avatar = fileInput.files[0];
     * const formData = user.toFormData();
     * // Use with fetch: fetch('/api/users', { method: 'POST', body: formData });
     * ```
     * @remarks
     * - `File` values are appended to FormData as is
     * - `Date` values are converted to ISO strings
     * - `null` values are skipped
     * - Arrays are processed recursively, indices are added for nested objects
     * - Nested objects are flattened with dot notation for property names
     */
    // eslint-disable-next-line max-lines-per-function
    public toFormData (formPrefix?: string, formData?: FormData): FormData {
        const newFormData = formData ?? new FormData();

        // eslint-disable-next-line max-lines-per-function
        const processObject = (obj: object, namePrefix: string): void => {
            for (const key of Reflect.ownKeys(obj)) {
                if (typeof key === "symbol") {
                    // eslint-disable-next-line no-continue
                    continue;
                }

                if (obj.hasOwnProperty(key)) {
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
                    if (Reflect.getMetadata("ts-serializable:jsonIgnore", obj.constructor.prototype, key) !== true) {
                        const jsonProp = obj instanceof SerializableCore ?
                            obj.getJsonPropertyName(key) :
                            SerializableCore.prototype.getJsonPropertyName.call(obj, key);
                        const name = namePrefix ?
                            `${namePrefix}.${jsonProp}` :
                            jsonProp;

                        /*
                         * The function is defined inside the function to capture variables and
                         * solve the problem of order of definition.
                         */
                        const processValue = (value: unknown, index?: number): void => {
                            if (Array.isArray(value)) {
                                for (const [oneIndex, oneVal] of value.entries()) {
                                    processValue(oneVal, oneIndex);
                                }
                            } else if (value === null) {
                                // Null is not sent in the form.
                            } else if (value instanceof File) {
                                newFormData.append(name, value);
                            } else if (value instanceof Date) {
                                newFormData.append(name, value.toISOString());
                            } else if (typeof value === "object") {
                                let prefix = name;

                                // For arrays of objects in form need add index
                                if (typeof index === "number") {
                                    prefix += `[${index.toString()}]`;
                                }

                                processObject(value, prefix);
                            } else {
                                // eslint-disable-next-line @typescript-eslint/no-base-to-string
                                newFormData.append(name, String(value));
                            }
                        };

                        processValue(Reflect.get(obj, key));
                    }
                }
            }
        };

        processObject(this, formPrefix ?? "");

        return newFormData;
    }

}
