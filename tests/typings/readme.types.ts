import { assertCompiles, example } from "./ReadmeExample.js";
import { it } from "node:test";

for (const heading of ["### Structured errors", "### @jsonConverter", "### @jsonLazyType", "### Output options"]) {
    it(`README: ${heading} runs against the installed package`, () => {
        assertCompiles(example(heading), true);
    });
}

for (const heading of [
    "### Basic Usage",
    "## Advanced Usage",
    "## Configuration Settings",
    "## View Models and DTOs",
    "**Usage with instance:**",
    "toJSON Function:",
    "Using Functions Together:"
]) {
    it(`README: ${heading} compiles as an independent module`, () => {
        assertCompiles(example(heading));
    });
}

it("exports classToFormData from the installed package", () => {
    assertCompiles(`
        ${example("### Standalone classToFormData")}
        const result: FormData = classToFormData({ id: 7 }, "user", form);
        if (result !== form || result.get("user.id") !== "7" || result.get("user.address.city") !== "London") {
            throw new Error("Unexpected classToFormData output");
        }
    `, true);
});

it("the installed package runs Quick Start and preserves the User type", () => {
    assertCompiles(`
        ${example("## Quick Start")}
        ${example("### Deep Copy")}
        if (originalUser.firstName !== "John") throw new Error("Copy changed the original");
        const text = JSON.stringify(json);
        const parsed: User = User.fromString(text);
        const updated: User = new User().fromString(text);
        if (!(parsed instanceof User) || updated.getFullName() !== "John Doe" || parsed.toJSON().age !== 30) {
            throw new Error("Unexpected Quick Start output");
        }
    `, true);
});

it("README: parsing JSON text returns a User with methods", () => {
    assertCompiles(`
        ${example("## Quick Start")}
        function parse(jsonString: string) {
            ${example("**With ts-serializable:**")}
        }
    `);
});

it("README: onError receives a typed warning from the installed package", () => {
    assertCompiles(`
        ${example("### Error Handling")}
        if (warnings.length !== 1 || !(warnings[0] instanceof DeserializationError) || warnings[0].path !== "name") {
            throw new Error("Expected a single warning for name");
        }
    `, true);
});

it("keeps field conversion and name resolution off the Serializable prototype", () => {
    assertCompiles(`
        import { Serializable, jsonProperty } from "ts-serializable";

        class Payload extends Serializable {
            @jsonProperty(String) deserializeProperty = "";
            @jsonProperty(Boolean) getJsonPropertyName = false;
            @jsonProperty(Number) onWrongType = 0;
        }

        if ("deserializeProperty" in Serializable.prototype || "getJsonPropertyName" in Serializable.prototype) {
            throw new Error("Unexpected property helpers on Serializable");
        }
        const model = Payload.fromJSON({ deserializeProperty: "data", getJsonPropertyName: true, onWrongType: 42 });
        if ("onWrongType" in Serializable.prototype || model.onWrongType !== 42) {
            throw new Error("Unexpected warning hook on Serializable");
        }
        if (model.toJSON().deserializeProperty !== "data" || model.toFormData().get("getJsonPropertyName") !== "true") {
            throw new Error("Model fields must not be called as library methods");
        }
    `, true);
});

it("standalone functions preserve the types of plain models and Serializable subclasses", () => {
    assertCompiles(`
        import { Serializable, fromJSON, jsonProperty, toJSON } from "ts-serializable";

        class Address {
            @jsonProperty(String) city = "";
        }
        class Person extends Serializable {
            @jsonProperty(Address) address = new Address();
            override toJSON() { return { ...super.toJSON(), kind: "person" }; }
        }

        const address: Address = fromJSON(Address, { city: "Rome" });
        const person: Person = fromJSON(new Person(), { address: toJSON(address) });
        const copy: Person = fromJSON(Person, toJSON(person));
        const form: FormData = copy.toFormData();
    `);
});
