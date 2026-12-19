import { assertCompiles, example } from "./ReadmeExample.js";
import { it } from "node:test";

it("README: Why Use ts-serializable accepts the documented JSON string", () => {
    assertCompiles(`
        ${example("## Quick Start")}
        function parse(jsonString: string) {
            ${example("**With ts-serializable:**")}
        }
    `);
});

it("README: StrictUser can override onWrongType", () => {
    assertCompiles(`
        import { Serializable, jsonProperty } from "ts-serializable";
        ${example("### Error Handling")}
    `);
});

it("README: the FormData example accepts File without a type cast", () => {
    assertCompiles(`
        declare const fileInput: { files: FileList };
        ${example("### Basic Usage")}
    `);
});
