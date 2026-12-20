import { FormDataSerializer } from "../serializers/FormDataSerializer.js";
import { Serializable } from "../classes/Serializable.js";

/** Append an object's fields to a new or existing form, optionally under a dotted prefix. */
export const classToFormData = (obj: object, formPrefix?: string, formData?: FormData): FormData => (obj instanceof Serializable ?
    obj.toFormData(formPrefix, formData) :
    new FormDataSerializer(formData).serialize(obj, formPrefix));
