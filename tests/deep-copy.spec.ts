

void import("reflect-metadata"); // Polyfill
import { describe, it } from "node:test";
import { assert } from "chai";

describe("Bonus features", () => {
    it("serializable must support deep copy", async () => {
        const { User } = await import("./models/User.js");
        const json = await import("./jsons/json-generator.json", { with: { type: "json" } });

        const user1 = new User().fromJSON(json.default);
        const user2 = new User().fromJSON(user1);

        assert.deepEqual(user1, user2);
    });
});
