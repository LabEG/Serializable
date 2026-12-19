/* eslint-disable max-classes-per-file */
import "reflect-metadata";
import { Directory, Readings, directoryData } from "./models/ContractModels.js";
import { Serializable, SerializationSettings, SnakeCaseNamingStrategy, jsonObject, jsonProperty, toJSON } from "../src/index.js";
import { describe, it } from "node:test";
import { User } from "./models/User.js";
import { assert } from "chai";

describe("Array fallback and unions", () => {
    it("rejects a malformed string array without inserting the default array as an element", () => {
        class Tags extends Readings {

            @jsonProperty([String])
            public tags: string[] = [];

        }

        const model = Tags.fromJSON({ tags: ["a", 123, "b"] });
        assert.deepEqual(model.tags, []);
        assert.lengthOf(model.errors, 1);
    });

    it("keeps the previous array on an invalid update", () => {
        const readings = Readings.fromJSON({ values: [42] });
        readings.fromJSON({ values: [1, "two"] });

        assert.deepEqual(readings.values, [42]);
        assert.lengthOf(readings.errors, 1);
    });

    it("tries the complete string array alternative without reporting failed numeric attempts", () => {
        const readings = Readings.fromJSON({ values: ["one", "two"] });

        assert.deepEqual(readings.values, ["one", "two"]);
        assert.isEmpty(readings.errors);
    });

    it("rejects a malformed row without inserting the whole matrix into a cell", () => {
        const readings = Readings.fromJSON({ matrix: [[1], [2, false]] });

        assert.deepEqual(readings.matrix, []);
        assert.lengthOf(readings.errors, 1);
    });
});

describe("Invalid dates", () => {
    it("falls through to String when Date cannot parse a string", () => {
        const readings = Readings.fromJSON({ timestamp: "not a date" });

        assert.strictEqual(readings.timestamp, "not a date");
        assert.isEmpty(readings.errors);
    });

    for (const value of ["invalid", new Date(Number.NaN)]) {
        it(`retains the previous timestamp for an invalid ${typeof value} and reports it once`, () => {
            const previous = new Date(0);
            const readings = Readings.fromJSON({ recordedAt: previous });
            readings.fromJSON({ recordedAt: value });

            assert.deepEqual(readings.errors, ["recordedAt"]);
            assert.deepEqual(readings.recordedAt, previous);
            assert.strictEqual(readings.toFormData().get("recordedAt"), previous.toISOString());
        });
    }
});

describe("Value conversion and copying", () => {
    it("unwraps a boxed false as false", () => {
        const user = User.fromJSON({ isActive: true });
        const boxed: unknown = Object(false);
        user.fromJSON({ isActive: boxed });

        assert.isFalse(user.isActive);
    });

    it("copies nested objects and arrays in an Object property", () => {
        class Model extends Serializable {

            @jsonProperty(Object)
            public data = { items: [{ count: 1 }] };

        }

        const original = new Model();
        original.data.items[0].count = 2;
        const copy = Model.fromJSON(original);
        assert.deepEqual(copy.data, original.data);
        copy.data.items[0].count = 3;
        assert.strictEqual(original.data.items[0].count, 2);
        assert.notStrictEqual(copy.data, original.data);
        assert.notStrictEqual(copy.data.items, original.data.items);
    });
});

describe("Serialization contracts", () => {
    it("applies jsonName and jsonIgnore to nested plain objects and arrays in toJSON", () => {
        assert.deepEqual(Directory.fromJSON(directoryData).toJSON(), directoryData);
    });

    it("applies jsonName and jsonIgnore to nested plain objects and arrays in JSON.stringify", () => {
        const directory = Directory.fromJSON(directoryData);
        assert.deepEqual(JSON.parse(JSON.stringify(directory)), directoryData);
    });

    it("preserves plain object fields named like library methods", () => {
        const data = { fromJSON: "value", onWrongType: 2, getJsonPropertyName: false };
        assert.deepEqual(toJSON(data), data);
    });

    it("omits undefined instead of appending the string undefined", () => {
        class Form extends Serializable {

            public optional?: string = void 0;

            public required: string = "present";

        }

        const form = new Form().toFormData();
        assert.deepEqual([...form.entries()], [["required", "present"]]);
    });

    it("keeps both array indices for nested FormData objects", () => {
        class Rows extends Serializable {

            public rows = [[{ id: 1 }], [{ id: 2 }]];

        }

        const form = new Rows().toFormData();
        assert.deepEqual([...form.entries()], [["rows[0][0].id", "1"], ["rows[1][0].id", "2"]]);
    });
});

describe("Naming overrides", () => {
    @jsonObject({})
    class Profile extends Serializable {

        @jsonProperty(String)
        public firstName: string = "";

    }

    it("inherits global naming when jsonObject has no namingStrategy", () => {
        const previous = Serializable.defaultSettings;
        try {
            Serializable.defaultSettings = new SerializationSettings();
            Serializable.defaultSettings.namingStrategy = new SnakeCaseNamingStrategy();
            const data = Object.fromEntries([["first_name", "Ada"]]);
            const profile = Profile.fromJSON(data);

            assert.strictEqual(profile.firstName, "Ada");
            assert.deepEqual(profile.toJSON(), data);
        } finally {
            Serializable.defaultSettings = previous;
        }
    });

    it("disables a class naming strategy when an operation explicitly passes null", () => {
        @jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
        class NamedProfile extends Profile {}

        const data = Object.fromEntries([["firstName", "Ada"], ["first_name", "Other"]]);
        const profile = NamedProfile.fromJSON(data, { namingStrategy: null });

        assert.strictEqual(profile.firstName, "Ada");
    });
});
