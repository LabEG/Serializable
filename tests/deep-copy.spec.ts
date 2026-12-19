import "reflect-metadata";
import { Friend, User } from "./models/User.js";
import { describe, it } from "node:test";
import { assert } from "chai";
import users from "./jsons/json-generator.json" with { type: "json" };

const [source] = users;

describe("Deep copy", () => {
    it("copies populated models without sharing arrays or friends", () => {
        const original = User.fromJSON(source);
        const copy = User.fromJSON(original);

        assert.strictEqual(original.id, source.id);
        assert.instanceOf(original.friends[0], Friend);
        assert.deepEqual(copy, original);
        assert.notStrictEqual(copy, original);
        assert.notStrictEqual(copy.tags, original.tags);
        assert.notStrictEqual(copy.friends, original.friends);
        assert.notStrictEqual(copy.friends[0], original.friends[0]);
    });

    it("leaves the original intact when changing the copy", () => {
        const original = User.fromJSON(source);
        const copy = User.fromJSON(original);

        copy.tags.push("new");
        copy.friends[0].name = "Changed";

        assert.deepEqual(original.tags, source.tags);
        assert.strictEqual(original.friends[0].name, source.friends[0].name);
    });

    it("creates an independent Date with the same timestamp", () => {
        const original = User.fromJSON(source);
        const copy = User.fromJSON(original);

        assert.instanceOf(original.registered, Date);
        assert.instanceOf(copy.registered, Date);
        assert.notStrictEqual(copy.registered, original.registered);
        assert.strictEqual(copy.registered.getTime(), original.registered.getTime());
        copy.registered.setTime(0);
        assert.strictEqual(original.registered.getTime(), Date.parse(source.registered));
    });
});
