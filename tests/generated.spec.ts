import { ErrorHandling, MissingMemberHandling } from "../src/index.js";
import { describe, it } from "node:test";
import { TestClass as TestClass1 } from "./models/generated/generated1.js";
import { TestClass as TestClass2 } from "./models/generated/generated2.js";
import { TestClass as TestClass3 } from "./models/generated/generated3.js";
import assert from "node:assert/strict";

const settings = {
    missingMemberHandling: MissingMemberHandling.Error,
    errorHandling: ErrorHandling.ThrowAggregate
};

describe("Generated nested models", () => {
    const fixtures = [(): TestClass1 => new TestClass1(), (): TestClass2 => new TestClass2(), (): TestClass3 => new TestClass3()];
    for (const [index, create] of fixtures.entries()) {
        it(`round-trips fixture ${String(index + 1)} without losing fields or model prototypes`, () => {
            const original = create();
            assert.deepStrictEqual(create().fromJSON(original), original);
            const restored = create().fromJSON(original.toJSON(), settings);
            assert.deepStrictEqual(restored, original);

            // JSON text erases Date identity when String is the first accepted alternative.
            const text = JSON.stringify(original);
            const parsed = create().fromString(text, settings);
            assert.strictEqual(JSON.stringify(parsed), text);
        });
    }
});
