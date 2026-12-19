import { assertCompiles, example } from "./ReadmeExample.js";
import { it } from "node:test";

it("README: the FormData example accepts File without a type cast", () => {
    assertCompiles(`
        declare const fileInput: { files: FileList };
        ${example("### Basic Usage")}
    `);
});

it("Quick Start: static and instance fromString preserve the User type", () => {
    assertCompiles(`
        ${example("## Quick Start")}
        const text = JSON.stringify(json);
        const parsed: User = User.fromString(text);
        const updated: User = new User().fromString(text);
    `);
});

it("a public onWrongType override can implement strict error handling", () => {
    assertCompiles(`
        import { Serializable } from "ts-serializable";
        class StrictUser extends Serializable {
            public override onWrongType(prop: string, message: string, value: unknown): void {
                throw new Error(prop + message);
            }
        }
        StrictUser.fromString("{}");
    `);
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
