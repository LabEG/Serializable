import type { AcceptedTypes } from "../models/AcceptedType.js";
import type { SerializationSettings } from "../models/SerializationSettings.js";

interface IPropertyMetadata<T> {
    define: (value: T) => PropertyDecorator;
    get: (target: object, property: string) => T | undefined;
}

// Decorators write to prototypes. getMetadata follows the prototype chain for inherited fields.
const propertyMetadata = <T>(key: string): IPropertyMetadata<T> => ({
    define: (value) => (target, property) => {
        Reflect.defineMetadata(key, value, target, property);
    },
    get: (target, property) => Reflect.getMetadata(key, target, property) as T | undefined
});

export const jsonTypes = propertyMetadata<AcceptedTypes[]>("ts-serializable:jsonTypes");
export const jsonName = propertyMetadata<string>("ts-serializable:jsonName");
export const jsonIgnore = propertyMetadata<boolean>("ts-serializable:jsonIgnore");

const objectKey = "ts-serializable:jsonObject";

export const defineObjectSettings = (target: object, settings: Partial<SerializationSettings>): void => {
    Reflect.defineMetadata(objectKey, settings, target);
};

export const getObjectSettings = (target: object): Partial<SerializationSettings> | undefined => {
    const prototype = Reflect.getPrototypeOf(target);
    if (prototype === null || typeof prototype.constructor !== "function") {
        return void 0;
    }
    return Reflect.getMetadata(objectKey, prototype.constructor) as Partial<SerializationSettings> | undefined;
};
