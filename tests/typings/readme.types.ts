import { assertCompiles, example } from "./ReadmeExample.js";
import { it } from "node:test";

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
