/* eslint-disable max-classes-per-file */
/* eslint-disable max-lines-per-function */
void import("reflect-metadata"); // Polyfill
import { type IDeserializationContext, NOT_MATCHED } from "../src/deserialization-strategies/IDeserializationStrategy.js";
import { describe, it } from "node:test";
import type { AcceptedTypes } from "../src/models/AcceptedType.js";
import { Serializable } from "../src/classes/Serializable.js";
import { assert } from "chai";
import { jsonProperty } from "../src/decorators/JsonProperty.js";
import { tryDeserializeValue } from "../src/deserializers/JsonDataDeserializer.js";

class Holder extends Serializable {

    @jsonProperty()
    public prop: unknown = "default";

    public errors: string[] = [];

    public onWrongType (prop: string, message: string): void {
        this.errors.push(`${prop} ${message}`);
    }

}

describe("Matching before fallback", () => {
    it("distinguishes a miss from null and undefined without invoking the field error handler", () => {
        const unexpected = (): never => {
            throw new Error("Matching scalar types must not recurse or report a mismatch");
        };
        const context: IDeserializationContext = {
            path: "prop",
            deserializeElement: unexpected,
            deserializeObject: unexpected,
            reportError: unexpected
        };

        assert.strictEqual(tryDeserializeValue([String, Number], false, context), NOT_MATCHED);
        assert.isNull(tryDeserializeValue([String, null], null, context));
        assert.isUndefined(tryDeserializeValue([String, void 0], void 0, context));
    });
});

describe("Deserialization strategies", () => {
    it("null and undefined are returned only for the same accepted types", () => {
        assert.isNull(new Holder().deserializeProperty("prop", [null], null));
        assert.isUndefined(new Holder().deserializeProperty("prop", [void 0], void 0));
        assert.strictEqual(new Holder().deserializeProperty("prop", [null], void 0), "default");
        assert.strictEqual(new Holder().deserializeProperty("prop", [void 0], null), "default");
    });

    it("primitives are converted and wrapper objects are converted too", () => {
        assert.strictEqual(new Holder().deserializeProperty("prop", [Boolean], false), false);
        assert.strictEqual(new Holder().deserializeProperty("prop", [Boolean], Object(true)), true);
        assert.strictEqual(new Holder().deserializeProperty("prop", [Number], Object(7)), 7);
        assert.strictEqual(new Holder().deserializeProperty("prop", [String], Object("wrapped")), "wrapped");
        assert.strictEqual(new Holder().deserializeProperty("prop", [Number], "42"), "default");
    });

    it("Object accepts any object, including null, arrays and functions", () => {
        assert.deepEqual(new Holder().deserializeProperty("prop", [Object], null), {});
        assert.isTrue(Array.isArray(new Holder().deserializeProperty("prop", [Object], [1])));
        assert.isFunction(new Holder().deserializeProperty("prop", [Object], (): number => 1));
    });

    it("invalid date is reported but still returned", () => {
        const holder = new Holder();
        const value = holder.deserializeProperty("prop", [Date], "not a date") as Date;

        assert.instanceOf(value, Date);
        assert.isTrue(Number.isNaN(value.getTime()));
        assert.deepEqual(holder.errors, ["prop is an invalid date"]);
    });

    it("every element of an array is processed by the type of the array", () => {
        const holder = new Holder();
        const value = holder.deserializeProperty("prop", [[String]], ["a", 1, "b"]);

        assert.deepEqual(value, ["a", "default", "b"]);
        assert.deepEqual(holder.errors, ["prop is invalid"]);
    });

    it("array without a type is reported and keeps the default value for every element", () => {
        const holder = new Holder();
        const value = holder.deserializeProperty("prop", [[]], ["a", 1, "b"]);

        assert.deepEqual(value, ["default", "default", "default"]);
        assert.deepEqual(holder.errors, ["prop invalid type", "prop is invalid", "prop is invalid", "prop is invalid"]);
    });

    it("the first accepted type that matches the value wins", () => {
        assert.strictEqual(new Holder().deserializeProperty("prop", [Number, String], "42"), "42");
        assert.strictEqual(new Holder().deserializeProperty("prop", [String, Number], Object(7)), 7);
        assert.strictEqual(new Holder().deserializeProperty("prop", [String, Number], 7), 7);
        assert.strictEqual(new Holder().deserializeProperty("prop", [String, Number], true), "default");
    });

    it("instances of Serializable subclasses are copied into new instances", () => {
        class Friend extends Serializable {

            @jsonProperty(Number)
            public id: number = 0;

        }

        const friend = new Friend();
        friend.id = 5;
        const value = new Holder().deserializeProperty("prop", [Friend], friend) as Friend;

        assert.instanceOf(value, Friend);
        assert.notStrictEqual(value, friend);
        assert.strictEqual(value.id, 5);
    });

    it("classes without the base class are created and populated", () => {
        class Address {

            @jsonProperty(String)
            public city: string = "";

        }

        const value = new Holder().deserializeProperty("prop", [Address], { city: "New York" }) as Address;

        assert.instanceOf(value, Address);
        assert.strictEqual(value.city, "New York");
    });

    it("built-in classes are not created from objects, their instances are returned as is", () => {
        const holder = new Holder();
        const file = new File(["a"], "a.txt");
        const acceptedTypes: AcceptedTypes = [File as unknown as AcceptedTypes];

        assert.strictEqual(holder.deserializeProperty("prop", acceptedTypes, file), file);
        assert.strictEqual(holder.deserializeProperty("prop", acceptedTypes, {}), "default");
        assert.strictEqual(holder.deserializeProperty("prop", [String], {}), "default");
        assert.deepEqual(holder.errors, ["prop is invalid", "prop is invalid"]);
    });
});
