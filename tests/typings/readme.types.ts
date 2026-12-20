import { assertCompiles, example } from "./ReadmeExample.js";
import { it } from "node:test";

const checks = [
    ["### Type Safety", "Product.fromJSON({ price: 99 }).price === 99"],
    ["### Default Values", "counter.count === 30"],
    ["### Structured errors", `order.prices.length === 0 && order.name === "" &&
        issues.map(issue => issue.path).join(",") === "prices[1],name"`],
    ["### @jsonConverter", `product.price === 2.5 && product.toJSON().id === "9007199254740993" &&
        Product.fromJSON(product).price === 2.5 && product.sizes.get("M") === 5 && product.tags.has("sale")`],
    ["### @jsonLazyType", "JSON.stringify(tree) === JSON.stringify({ children: [{ children: [] }] })"],
    ["### @jsonIgnore", "!(\"password\" in new User().toJSON())"],
    ["### @jsonName", "User.fromJSON({ user_id: 7 }).toJSON().user_id === 7"],
    ["### @jsonObject", "User.fromJSON({ first_name: 'Ada' }).firstName === 'Ada'"],
    ["## Advanced Usage", "copy.birthdate instanceof Date && copy.address?.city === 'London' && copy.firstName === 'John'"],
    ["## Configuration Settings", "user.firstName === 'Jane'"],
    ["### Output options", `report.toJSON(settings).created === "/Date(42)/" &&
        report.toFormData(undefined, undefined, settings).get("tags[]") === "paid"`],
    ["## View Models and DTOs", "JSON.stringify(user) === JSON.stringify({ firstName: '', familyName: '' })"],
    ["toJSON Function:", "json.family_name === 'Doe' && !('password' in json)"],
    ["## Naming Strategies", `user.firstName === json.first_name && user.dateOfBirth?.toISOString() === json.date_of_birth &&
        user.veryStrangePropertyName === json["very::strange::json:name"]`],
    ["### Custom naming strategy", "account.name === 'Ada' && account.toJSON(options).api_name === 'Ada'"],
    ["### Nested Objects", "user.address instanceof Address && user.address.city === 'New York'"],
    ["### Arrays of Objects", "team.members[0] instanceof User && team.members[1].firstName === 'Jane' && team.members[0].age === 30"]
] as const;

for (const [heading, condition] of checks) {
    it(`README: ${heading} produces the documented result`, () => {
        assertCompiles(`${example(heading)}\nif (!(${condition})) throw new Error("Unexpected example result");`, true);
    });
}

it("README: browser file input and fetch compile without making a network request", () => {
    assertCompiles(example("### Basic Usage"));
});

it("README: field declarations accept null, arrays and nested models", () => {
    assertCompiles(`
        import { Serializable, jsonProperty } from "ts-serializable";
        class Address { @jsonProperty(String) city = ""; }
        class Profile extends Serializable {
            ${example("### @jsonProperty")}
        }
        const profile = Profile.fromJSON({ name: "Ada", age: null, tags: ["test"], address: { city: "London" } });
        if (profile.name !== "Ada" || profile.age !== null || profile.tags[0] !== "test" ||
            !(profile.address instanceof Address) || profile.address.city !== "London" || profile.middleName !== undefined) {
            throw new Error("Unexpected field values");
        }
    `, true);
});

it("README: both standalone overloads populate Product", () => {
    assertCompiles(`
        ${example("**Usage with instance:**")}
        if (product.price !== 999.99 || !(product.releaseDate instanceof Date)) throw new Error("Instance update failed");
        {
            ${example("**Usage with class constructor:**")}
            if (!(product instanceof Product) || product.name !== "Laptop") throw new Error("Construction failed");
        }
    `, true);
});

it("README: both standalone workflows produce the original wire keys", () => {
    assertCompiles(`
        ${example("Using Functions Together:")}
        if (!(request instanceof ApiRequest) || JSON.stringify(jsonToSend) !== JSON.stringify(apiData)) {
            throw new Error("Constructor round trip failed");
        }
        {
            ${example("**Alternative approach using instance:**")}
            if (JSON.stringify(jsonToSend) !== JSON.stringify(apiData)) throw new Error("Instance round trip failed");
        }
    `, true);
});

it("README: nested file uploads work with a prefix and an existing form", () => {
    assertCompiles(`
        ${example("### Complex Object Graphs")}
        ${example("### With Custom Prefix")}
        ${example("### Appending to Existing FormData")}
        const resume = formData.get("documents[0].file");
        if (!(resume instanceof File) || resume.name !== "resume.pdf" || formData.has("password") ||
            prefixedForm.get("employee.homeAddress.street") !== "123 Main St" ||
            existingFormData.get("companyId") !== "12345" || existingFormData.get("employee.firstName") !== "John") {
            throw new Error("Unexpected nested FormData");
        }
    `, true);
});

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
        const jsonString = JSON.stringify(json);
        {
            ${example("**Without ts-serializable:**")}
            if (user instanceof User) throw new Error("Expected a plain object");
        }
        {
            ${example("**With ts-serializable:**")}
            if (user.getFullName() !== "John Doe") throw new Error("Incorrect full name");
        }
    `, true);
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

it("README: uses the class accepting all supplied keys when checking unknown members", () => {
    assertCompiles(`
        ${example("#### Choosing between classes")}
        if (!(contact.primary instanceof Phone) || contact.primary.number !== "555") {
            throw new Error("Phone fields were lost");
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
