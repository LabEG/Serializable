/* eslint-disable max-classes-per-file */
/* eslint-disable max-lines-per-function */
import { type IDeserializationContext, NOT_MATCHED } from "../src/deserialization-strategies/IDeserializationStrategy.js";
import { describe, it } from "node:test";
import { Serializable } from "../src/classes/Serializable.js";
import type { SerializationSettings } from "../src/models/SerializationSettings.js";
import { assert } from "chai";
import { fromJSON } from "../src/functions/FromJSON.js";
import { jsonProperty } from "../src/decorators/JsonProperty.js";
import { tryDeserializeValue } from "../src/deserialization-strategies/DeserializationStrategies.js";

class Holder extends Serializable {

    public prop: unknown = "default";

    public errors: string[] = [];

    public readonly settings: Partial<SerializationSettings> = {
        onError: (error) => {
            this.errors.push(error.message);
        }
    };

    public read (types: Parameters<typeof jsonProperty>, value: unknown): unknown {
        jsonProperty(...types)(this, "prop");
        return this.fromJSON({ prop: value }, this.settings).prop;
    }

}

describe("Matching before fallback", () => {
    it("skips incompatible array and class alternatives before reporting errors", () => {
        const holder = new Holder();
        assert.strictEqual(holder.read([[Number], Holder, String], "text"), "text");
        assert.deepEqual(holder.read([Holder, [Number]], [1]), [1]);
        assert.isNull(holder.read([Holder, null], null));
        assert.isEmpty(holder.errors);
    });

    it("falls back for uncloneable data but propagates exceptions from getters", () => {
        const holder = new Holder();
        const record = { unsupported: Symbol("value") };
        assert.strictEqual(holder.read([Object], record), "default");
        assert.deepEqual(holder.errors, ["prop is invalid"]);

        const broken = Object.defineProperty({}, "value", {
            enumerable: true,
            get (): never {
                throw new Error("getter failed");
            }
        });
        assert.throws(() => {
            holder.read([Object], broken);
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
        assert.strictEqual(holder.fromString("null", holder.settings), holder);
        holder.fromString("42", holder.settings);
        holder.fromJSON([1], holder.settings);
        assert.strictEqual(holder.prop, "default");
        assert.deepEqual(holder.errors, ["$ is not an object", "$ is not an object", "$ is not an object"]);
    });

    it("warns once and keeps the original value for both model styles by default", (context) => {
        class Plain {

            @jsonProperty(String)
            public name = "original";

        }

        const log = context.mock.method(console, "warn", () => void 0);
        const model = Object.assign(new Serializable(), { name: "original" });
        jsonProperty(String)(model, "name");
        assert.strictEqual(model.fromJSON({ name: 42 }).name, "original");
        assert.strictEqual(fromJSON(Plain, { name: 42 }).name, "original");
        assert.deepEqual(log.mock.calls.map((call) => call.arguments), [
            ["Serializable.fromJSON: json.name is invalid:", 42],
            ["Plain.fromJSON: json.name is invalid:", 42]
        ]);
    });
});

describe("Deserialization strategies", () => {
    it("null and undefined are returned only for the same accepted types", () => {
        assert.isNull(new Holder().read([null], null));
        assert.isUndefined(new Holder().read([void 0], void 0));
        assert.strictEqual(new Holder().read([null], void 0), "default");
        assert.strictEqual(new Holder().read([void 0], null), "default");
    });

    it("primitives are converted and wrapper objects are converted too", () => {
        assert.strictEqual(new Holder().read([Boolean], false), false);
        assert.strictEqual(new Holder().read([Boolean], Object(true)), true);
        assert.strictEqual(new Holder().read([Number], Object(7)), 7);
        assert.strictEqual(new Holder().read([String], Object("wrapped")), "wrapped");
        assert.strictEqual(new Holder().read([Number], "42"), "default");
    });

    it("Object accepts plain records; null and arrays need an explicit alternative", () => {
        const holder = new Holder();
        assert.strictEqual(holder.read([Object], null), "default");
        assert.strictEqual(holder.read([Object], [1]), "default");
        assert.strictEqual(holder.read([Object], (): number => 1), "default");
        assert.isNull(holder.read([Object, null], null));
        assert.deepEqual(holder.read([Object, [Number]], [1]), [1]);
        assert.lengthOf(holder.errors, 3);
    });

    it("invalid dates are reported once and leave the field unchanged", () => {
        const holder = new Holder();
        const value = holder.read([Date], "not a date");

        assert.strictEqual(value, "default");
        assert.deepEqual(holder.errors, ["prop is an invalid date"]);
    });

    it("accepts mixed elements only when the union is inside the array declaration", () => {
        const holder = new Holder();
        const mixed = ["a", 1, "b"];

        const accepted = holder.read([[String, Number]], mixed);
        assert.deepEqual(accepted, mixed);
        assert.strictEqual(holder.read([[String], [Number]], mixed), accepted);
        assert.deepEqual(holder.errors, ["prop is invalid"]);
    });

    it("an empty array declaration is rejected once rather than once per element", () => {
        const holder = new Holder();
        const value = holder.read([[]], ["a", 1, "b"]);

        assert.strictEqual(value, "default");
        assert.deepEqual(holder.errors, ["prop invalid type"]);
    });

    it("the first accepted type that matches the value wins", () => {
        assert.strictEqual(new Holder().read([Number, String], "42"), "42");
        assert.strictEqual(new Holder().read([String, Number], Object(7)), 7);
        assert.strictEqual(new Holder().read([String, Number], 7), 7);
        assert.strictEqual(new Holder().read([String, Number], true), "default");
    });

    it("instances of Serializable subclasses are copied into new instances", () => {
        class Friend extends Serializable {

            @jsonProperty(Number)
            public id: number = 0;

        }

        const friend = new Friend();
        friend.id = 5;
        const value = new Holder().read([Friend], friend) as Friend;

        assert.instanceOf(value, Friend);
        assert.notStrictEqual(value, friend);
        assert.strictEqual(value.id, 5);
    });

    it("classes without the base class are created and populated", () => {
        class Address {

            @jsonProperty(String)
            public city: string = "";

        }

        const value = new Holder().read([Address], { city: "New York" }) as Address;

        assert.instanceOf(value, Address);
        assert.strictEqual(value.city, "New York");
    });

    it("built-in classes are not created from objects, their instances are returned as is", () => {
        const holder = new Holder();
        const file = new File(["a"], "a.txt");
        assert.strictEqual(holder.read([File], file), file);
        assert.strictEqual(holder.read([File], {}), file);
        assert.strictEqual(holder.read([String], {}), file);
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
        assert.strictEqual(holder.read([Token], token), token);
        assert.strictEqual(holder.read([Token], { id: 8 }), token);
        assert.deepEqual(holder.errors, ["prop is invalid"]);
    });
});
