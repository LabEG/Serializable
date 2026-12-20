import { FormDataSerializer } from "../serializers/FormDataSerializer.js";
import { Serializable } from "../classes/Serializable.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

/** Append an object's fields to a new or existing form, optionally under a dotted prefix. */
export const classToFormData = (
    obj: object,
    formPrefix?: string,
    formData?: FormData,
    settings?: Partial<SerializationSettings>
// eslint-disable-next-line @typescript-eslint/max-params -- keep prefix and existing form in their original positions
): FormData => (obj instanceof Serializable ?
    obj.toFormData(formPrefix, formData, settings) :
    new FormDataSerializer(formData, settings).serialize(obj, formPrefix));
