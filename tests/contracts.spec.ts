/* eslint-disable max-classes-per-file */
import {
    CamelCaseNamingStrategy,
    KebabCaseNamingStrategy,
    PascalCaseNamingStrategy,
    Serializable,
    SnakeCaseNamingStrategy,
    classToFormData,
    jsonIgnore,
    jsonName,
    jsonObject,
    jsonProperty,
    toJSON
} from "../src/index.js";
import { Contact, Directory, Readings, collectWarnings, directoryData } from "./models/ContractModels.js";
import { describe, it } from "node:test";
import { assert } from "chai";

describe("Array and date contracts", () => {
    it("deserializes a numeric array and independent rows in a nested array", () => {
        const matrix = [[1, 2], [], [3]];
        const errors: string[] = [];
        const readings = Readings.fromJSON({ values: [0, 1], matrix }, collectWarnings(errors));

        assert.deepEqual(readings.values, [0, 1]);
        assert.deepEqual(readings.matrix, matrix);
        assert.notStrictEqual(readings.matrix, matrix);
        assert.notStrictEqual(readings.matrix[0], matrix[0]);
        assert.isEmpty(errors);
    });

    it("prefers Date over String for valid dates and accepts null where declared", () => {
        const timestamp = "2026-01-02T03:04:05.000Z";
        const errors: string[] = [];
        const settings = collectWarnings(errors);
        const readings = Readings.fromJSON({ timestamp, recordedAt: timestamp }, settings);

        assert.instanceOf(readings.timestamp, Date);
        assert.strictEqual(readings.timestamp.toISOString(), timestamp);
        assert.strictEqual(readings.toFormData().get("recordedAt"), timestamp);
        readings.fromJSON({ recordedAt: null }, settings);
        assert.isNull(readings.recordedAt);
        assert.isEmpty(errors);
    });
});

describe("classToFormData", () => {
    it("appends decorated fields to the supplied form without requiring inheritance", () => {
        const directory = Directory.fromJSON(directoryData);
        const form = classToFormData({ id: 7 });

        assert.strictEqual(classToFormData(directory.primary, "primary", form), form);
        assert.deepEqual([...form.entries()], [["id", "7"], ["primary.label", "Ada"]]);
    });

    it("matches the instance method for Serializable models", () => {
        const directory = Directory.fromJSON(directoryData);
        assert.deepEqual([...classToFormData(directory).entries()], [...directory.toFormData().entries()]);
    });
});

describe("Nested plain classes", () => {
    it("applies decorators when reading and serializing each plain instance", () => {
        const directory = Directory.fromJSON(directoryData);

        assert.instanceOf(directory.primary, Contact);
        assert.instanceOf(directory.contacts[0], Contact);
        assert.strictEqual(directory.primary.displayName, "Ada");
        assert.isTrue(directory.primary.localOnly);
        assert.deepEqual(toJSON(directory.primary), directoryData.primary);
        assert.deepEqual(directory.contacts.map(toJSON), directoryData.contacts);
    });

    it("renames and omits the same fields in nested FormData objects and arrays", () => {
        const directory = Directory.fromJSON(directoryData);

        assert.deepEqual([...directory.toFormData().entries()], [
            ["primary.label", "Ada"],
            ["contacts[0].label", "Lin"],
            ["contacts[1].label", "Sam"]
        ]);
    });

    it("transforms only affected branches in nested arrays without changing the model", () => {
        const directory = Directory.fromJSON(directoryData);
        const matrix = [[directory.primary], [directory.contacts[0]]];
        const labels = ["unchanged"];
        const result = toJSON({ container: { matrix }, labels });

        assert.deepEqual(result.container, { matrix: [[directoryData.primary], [directoryData.contacts[0]]] });
        assert.strictEqual(result.labels, labels);
        assert.strictEqual(matrix[0][0], directory.primary);
        assert.isTrue(directory.primary.localOnly);
        assert.strictEqual(directory.primary.displayName, "Ada");
    });

    it("reuses the transformed version when the same object occurs more than once", () => {
        const contact = new Contact();
        const result = toJSON({ primary: contact, secondary: contact });
        assert.deepEqual(result.primary, { label: "" });
        assert.strictEqual(result.primary, result.secondary);
    });
});

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
class Person extends Serializable {

    @jsonProperty(String)
    public firstName: string = "";

    @jsonName("custom-name")
    @jsonProperty(String)
    public lastName: string = "";

    @jsonIgnore()
    public localOnly: boolean = true;

}

class Employee extends Person {}

describe("Metadata after warm-up", () => {
    it("applies per-call settings even after matching the same field types", () => {
        const shared = Employee.fromJSON({ firstName: "default" });
        const input = Object.fromEntries([["first_name", "snake"], ["firstName", "raw"], ["first-name", "kebab"]]);

        assert.strictEqual(shared.fromJSON(input).firstName, "snake");
        assert.strictEqual(shared.fromJSON(input, { namingStrategy: null }).firstName, "raw");
        assert.strictEqual(shared.fromJSON(input, { namingStrategy: new KebabCaseNamingStrategy() }).firstName, "kebab");
        assert.strictEqual(shared.fromJSON(input).firstName, "snake");
    });

    it("observes late inherited metadata and instance overrides without affecting siblings", () => {
        class Base extends Person {}
        class Child extends Base {}

        const first = new Child();
        assert.hasAllKeys(first.toJSON(), ["first_name", "custom-name"]);
        jsonName("inherited")(Base.prototype, "firstName");
        assert.hasAllKeys(first.toJSON(), ["inherited", "custom-name"]);
        jsonName("local")(first, "firstName");
        assert.hasAllKeys(first.toJSON(), ["local", "custom-name"]);
        assert.hasAllKeys(new Child().toJSON(), ["inherited", "custom-name"]);
        assert.hasAllKeys(new Person().toJSON(), ["first_name", "custom-name"]);
    });
});

describe("Inherited decorators and naming precedence", () => {
    it("inherits class settings and property metadata for JSON and FormData", () => {
        const data = Object.fromEntries([["first_name", "Ada"], ["custom-name", "Lovelace"]]);
        const employee = Employee.fromJSON(data);

        assert.strictEqual(employee.firstName, "Ada");
        assert.strictEqual(employee.lastName, "Lovelace");
        assert.deepEqual(employee.toJSON(), data);
        assert.deepEqual(Object.fromEntries(employee.toFormData()), data);
    });

    for (const [strategy, name, key] of [
        [new CamelCaseNamingStrategy(), "FirstName", "firstName"],
        [new PascalCaseNamingStrategy(), "firstName", "FirstName"],
        [new SnakeCaseNamingStrategy(), "firstName", "first_name"],
        [new KebabCaseNamingStrategy(), "firstName", "first-name"]
    ] as const) {
        it(`${strategy.constructor.name} maps both ways and never replaces an explicit name`, () => {
            const settings = { namingStrategy: strategy };
            const data = Object.fromEntries([["firstName", "fallback"], [key, "Ada"], ["custom-name", "Lovelace"]]);
            const employee = Employee.fromJSON(data, settings);

            assert.strictEqual(strategy.toJsonName(name), key);
            assert.strictEqual(strategy.fromJsonName(key), name);
            assert.strictEqual(employee.firstName, "Ada");
            assert.strictEqual(employee.lastName, "Lovelace");
            assert.hasAllKeys(employee.toJSON(), ["first_name", "custom-name"]);
        });
    }
});
