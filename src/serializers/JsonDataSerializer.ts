import { type PropertyNameResolver, serializableEntries } from "./SerializableEntries.js";
import { resolvePropertyName } from "../core/SettingsResolver.js";

export class JsonDataSerializer {

    private readonly nameOf: PropertyNameResolver;

    public constructor (nameOf: PropertyNameResolver = resolvePropertyName) {
        this.nameOf = nameOf;
    }

    /** Keep nested values intact; JSON.stringify invokes their own toJSON hooks. */
    public serialize (target: object): Record<string, unknown> {
        return Object.fromEntries(serializableEntries(target, this.nameOf));
    }

}
