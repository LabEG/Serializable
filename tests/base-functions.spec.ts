import "reflect-metadata";
import { Friend, User } from "./models/User.js";
import { FriendSimple, UserSimple } from "./models/UserSimple.js";
import { Serializable, SnakeCaseNamingStrategy, fromJSON, jsonIgnore, jsonName, jsonObject, jsonProperty, toJSON } from "../src/index.js";
import { describe, it } from "node:test";
import { assert } from "chai";
import users from "./jsons/json-generator.json" with { type: "json" };

const [source] = users;
const text = JSON.stringify(source);
const loaders = [
    ["user.fromJSON", (): User => new User().fromJSON(source), User, Friend],
    ["User.fromJSON", (): User => User.fromJSON(source), User, Friend],
    ["user.fromString", (): User => new User().fromString(text), User, Friend],
    ["User.fromString", (): User => User.fromString(text), User, Friend],
    ["fromJSON(instance, json)", (): UserSimple => fromJSON(new UserSimple(), source), UserSimple, FriendSimple],
    ["fromJSON(constructor, json)", (): UserSimple => fromJSON(UserSimple, source), UserSimple, FriendSimple]
] as const;

describe("Deserialization entry points", () => {
    for (const [name, load, userType, friendType] of loaders) {
        it(`${name} populates the model, date and nested friends`, () => {
            const user = load();

            assert.instanceOf(user, userType);
            assert.instanceOf(user.registered, Date);
            assert.lengthOf(user.friends, source.friends.length);
            for (const friend of user.friends) {
                assert.instanceOf(friend, friendType);
            }
            assert.deepEqual<object>(user, { ...source, registered: new Date(source.registered), isExpanded: false });
        });
    }

    it("updates an existing instance without resetting missing fields", () => {
        const user = User.fromJSON(source);
        const { friends } = user;

        assert.strictEqual(user.fromJSON({ name: "Updated", tags: ["new"] }), user);
        assert.strictEqual(user.name, "Updated");
        assert.deepEqual(user.tags, ["new"]);
        assert.strictEqual(user.id, source.id);
        assert.strictEqual(user.friends, friends);
    });
});

describe("Standalone toJSON", () => {
    it("serializes a record without a prototype or constructor", () => {
        const data = Object.create(null) as Record<string, string>;
        data.name = "Ada";
        assert.deepEqual(toJSON(data), { name: "Ada" });
    });

    it("omits ignored fields and preserves the date and array references", () => {
        const user = new UserSimple();
        assert.strictEqual(fromJSON(user, source), user);
        user.isExpanded = true;
        const serialized = toJSON(user);

        assert.deepEqual(Object.keys(serialized), Object.keys(user).filter((key) => key !== "isExpanded"));
        assert.notProperty(serialized, "isExpanded");
        assert.strictEqual(serialized.name, source.name);
        assert.instanceOf(serialized.registered, Date);
        assert.strictEqual(serialized.registered, user.registered);
        assert.strictEqual(serialized.friends, user.friends);
    });

    it("respects jsonName, jsonIgnore and naming strategy for plain classes", () => {
        @jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
        class ApiRequest {

            @jsonProperty(String)
            public requestId: string = "REQ-12345";

            @jsonProperty(String)
            @jsonName("login")
            public userName: string = "john_doe";

            @jsonIgnore()
            public password: string = "secret";

        }

        const request = new ApiRequest();
        const serialized = toJSON(request);

        assert.deepEqual(Object.keys(serialized), ["request_id", "login"]);
        assert.strictEqual(serialized.request_id, "REQ-12345");
        assert.strictEqual(serialized.login, "john_doe");
        assert.isFalse(request instanceof Serializable);
    });
});
