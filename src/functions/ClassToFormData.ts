import { FormDataSerializer } from "../serializers/FormDataSerializer.js";
import { Serializable } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/**
 * Append a model's own string-keyed fields, including non-enumerable fields, to FormData.
 * Honors `@jsonIgnore`, `@jsonName` and field converters without requiring `@jsonProperty`.
 * For `Serializable` instances, delegates to their `toFormData` method.
 *
 * Nested objects use dotted paths. Files are appended directly, valid dates are formatted,
 * and other scalar values become strings. Null, undefined and invalid dates are skipped.
 *
 * @param obj - Model or plain object to serialize.
 * @param formPrefix - Optional path before each key, e.g. `order` yields `order.items[0].id`.
 * @param formData - Form to append to without replacing existing entries. Omit to create a new form.
 * @param settings - Per-call overrides. `ArrayFormat.Auto` repeats scalar keys and indexes objects and nested arrays.
 * @returns The supplied form or the newly created one.
 * @throws {TypeError} For a cycle with `ReferenceLoopHandling.Error`. Entries already appended remain in the form.
 */
export const classToFormData = (
    obj: object,
    formPrefix?: string,
    formData?: FormData,
    settings?: Partial<SerializationSettings>
// eslint-disable-next-line @typescript-eslint/max-params -- keep prefix and existing form in their original positions
): FormData => (obj instanceof Serializable ?
    obj.toFormData(formPrefix, formData, settings) :
    new FormDataSerializer(formData, settings).serialize(obj, formPrefix));
