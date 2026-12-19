/* eslint-disable max-classes-per-file */
/* eslint-disable max-lines-per-function */
void import("reflect-metadata"); // Polyfill
import { type IDeserializationContext, NOT_MATCHED } from "../src/deserialization-strategies/IDeserializationStrategy.js";
import { describe, it } from "node:test";
import { Serializable } from "../src/classes/Serializable.js";
import { assert } from "chai";
import { fromJSON } from "../src/functions/FromJSON.js";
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
    it("skips incompatible array and class alternatives before reporting errors", () => {
        const holder = new Holder();
        assert.strictEqual(holder.deserializeProperty("prop", [[Number], Holder, String], "text"), "text");
        assert.deepEqual(holder.deserializeProperty("prop", [Holder, [Number]], [1]), [1]);
        assert.isNull(holder.deserializeProperty("prop", [Holder, null], null));
        assert.isEmpty(holder.errors);
    });

    it("falls back for uncloneable data but propagates exceptions from getters", () => {
        const holder = new Holder();
        const record = { unsupported: Symbol("value") };
        assert.strictEqual(holder.deserializeProperty("prop", [Object], record), "default");
        assert.deepEqual(holder.errors, ["prop is invalid"]);

        const broken = Object.defineProperty({}, "value", {
            enumerable: true,
            get (): never {
                throw new Error("getter failed");
            }
        });
        assert.throws(() => {
            holder.deserializeProperty("prop", [Object], broken);
        }, "getter failed");
        assert.lengthOf(holder.errors, 1);
    });

    it("distinguishes a miss from null and undefined without invoking the field error handler", () => {
        const unexpected = (): never => {
            throw new Error("Matching scalar types must not recurse or report a mismatch");
        };
        const context: IDeserializationContext = {
            path: "prop",
            deserializeElement: unexpected,
            deserializeObject: unexpected,
            mismatch: unexpected
        };

        assert.strictEqual(tryDeserializeValue([String, Number], false, context), NOT_MATCHED);
        assert.isNull(tryDeserializeValue([String, null], null, context));
        assert.isUndefined(tryDeserializeValue([String, void 0], void 0, context));
    });
});

describe("Deserialization errors", () => {
    it("distinguishes malformed JSON from valid JSON with an invalid root", () => {
        const holder = new Holder();
        assert.throws(() => {
            Holder.fromString("{");
        }, SyntaxError);
        assert.strictEqual(holder.fromString("null"), holder);
        holder.fromString("42");
        holder.fromJSON([1]);
        assert.strictEqual(holder.prop, "default");
        assert.deepEqual(holder.errors, ["null is not an object", "42 is not an object", "1 is not an object"]);
    });

    it("logs a mismatch once and keeps the original value for both model styles", (context) => {
        class Plain {

            @jsonProperty(String)
            public name = "original";

        }

        const log = context.mock.method(console, "error", () => void 0);
        const model = Object.assign(new Serializable(), { name: "original" });
        assert.strictEqual(model.deserializeProperty("name", [String], 42), "original");
        assert.strictEqual(fromJSON(Plain, { name: 42 }).name, "original");
        assert.deepEqual(log.mock.calls.map((call) => call.arguments), [
            ["Serializable.fromJSON: json.name is invalid:", 42],
            ["Plain.fromJSON: json.name is invalid:", 42]
        ]);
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

    it("Object accepts plain records; null and arrays need an explicit alternative", () => {
        const holder = new Holder();
        assert.strictEqual(holder.deserializeProperty("prop", [Object], null), "default");
        assert.strictEqual(holder.deserializeProperty("prop", [Object], [1]), "default");
        assert.strictEqual(holder.deserializeProperty("prop", [Object], (): number => 1), "default");
        assert.isNull(holder.deserializeProperty("prop", [Object, null], null));
        assert.deepEqual(holder.deserializeProperty("prop", [Object, [Number]], [1]), [1]);
        assert.lengthOf(holder.errors, 3);
    });

    it("invalid dates are reported once and leave the field unchanged", () => {
        const holder = new Holder();
        const value = holder.deserializeProperty("prop", [Date], "not a date");

        assert.strictEqual(value, "default");
        assert.deepEqual(holder.errors, ["prop is an invalid date"]);
    });

    it("accepts mixed elements only when the union is inside the array declaration", () => {
        const holder = new Holder();
        const mixed = ["a", 1, "b"];

        assert.deepEqual(holder.deserializeProperty("prop", [[String, Number]], mixed), mixed);
        assert.strictEqual(holder.deserializeProperty("prop", [[String], [Number]], mixed), "default");
        assert.deepEqual(holder.errors, ["prop is invalid"]);
    });

    it("an empty array declaration is rejected once rather than once per element", () => {
        const holder = new Holder();
        const value = holder.deserializeProperty("prop", [[]], ["a", 1, "b"]);

        assert.strictEqual(value, "default");
        assert.deepEqual(holder.errors, ["prop invalid type"]);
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
        assert.strictEqual(holder.deserializeProperty("prop", [File], file), file);
        assert.strictEqual(holder.deserializeProperty("prop", [File], {}), "default");
        assert.strictEqual(holder.deserializeProperty("prop", [String], {}), "default");
        assert.deepEqual(holder.errors, ["prop is invalid", "prop is invalid"]);
    });
});

describe("Instance-only constructors", () => {
    it("never calls a constructor requiring arguments when given a plain object", () => {
        class Token {

            public readonly id: number;

            public constructor (id: number) {
                this.id = id;
            }

        }

        const token = new Token(7);
        const holder = new Holder();
        assert.strictEqual(holder.deserializeProperty("prop", [Token], token), token);
        assert.strictEqual(holder.deserializeProperty("prop", [Token], { id: 8 }), "default");
        assert.deepEqual(holder.errors, ["prop is invalid"]);
    });
});
