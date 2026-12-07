void import("reflect-metadata"); // Polyfill
import { describe, it } from "node:test";
import type { AcceptedTypes } from "../src/models/AcceptedType.js";
import type { User as IUser } from "./models/User.js";
import { Serializable } from "../src/classes/Serializable.js";
import { assert } from "chai";
import { jsonProperty } from "../src/decorators/JsonProperty.js";

describe("Decorators", () => {
    it("user property marked as jsonIgnore must by dropped", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });
        const [object] = Reflect.get(json, "default");

        const user = new User().fromJSON(object);
        user.isExpanded = true;
        const obj = JSON.parse(JSON.stringify(user)) as IUser;

        assert.isUndefined(obj.isExpanded);
    });

    it("property with a built-in type must keep its default value when JSON has an object", () => {
        class Profile extends Serializable {

            @jsonProperty(String)
            public name: string = "default";

            @jsonProperty(Number)
            public age: number = 0;

            @jsonProperty(File as unknown as AcceptedTypes, null)
            public avatar: File | null = null;

            public errors: string[] = [];

            public onWrongType (prop: string, message: string): void {
                this.errors.push(`${prop} ${message}`);
            }

        }

        const profile = new Profile().fromJSON({ name: {}, age: {}, avatar: {} });

        assert.strictEqual(profile.name, "default", "name is not equal");
        assert.strictEqual(profile.age, 0, "age is not equal");
        assert.strictEqual(profile.avatar, null, "avatar is not equal");
        assert.deepEqual(profile.errors, ["name is invalid", "age is invalid", "avatar is invalid"]);
    });
});
