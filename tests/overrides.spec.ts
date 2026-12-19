/* eslint-disable max-classes-per-file */
import "reflect-metadata";
import { Serializable, SnakeCaseNamingStrategy, fromJSON, jsonProperty, toJSON } from "../src/index.js";
import { describe, it } from "node:test";
import { assert } from "chai";
import { getDeserializationStrategies } from "../src/deserialization-strategies/DeserializationStrategies.js";

class Label extends Serializable {

    @jsonProperty(String)
    public text: string = "";

    @jsonProperty([String])
    public otherNames: string[] = [];

    public override fromJSON (...args: Parameters<Serializable["fromJSON"]>): this {
        super.fromJSON(...args);
        this.text = this.text.toUpperCase();
        return this;
    }

    public override getJsonPropertyName (...args: Parameters<Serializable["getJsonPropertyName"]>): string {
        return args[0] === "text" ? "label" : super.getJsonPropertyName(...args);
    }

    public override deserializeProperty (...args: Parameters<Serializable["deserializeProperty"]>): unknown {
        const value = super.deserializeProperty(...args);
        return typeof value === "string" ? value.trim() : value;
    }

    public override toJSON (): Record<string, unknown> {
        return { ...super.toJSON(), kind: "label" };
    }

    public override onWrongType (prop: string, message: string): never {
        throw new TypeError(`${this.constructor.name}.${prop} ${message}`);
    }

}

class Group {

    @jsonProperty([Label])
    public labels: Label[] = [];

}

describe("Serializable overrides", () => {
    it("dispatches standalone functions to overrides that delegate to super", () => {
        const label = new Label();
        assert.strictEqual(fromJSON(label, { label: "  red  " }), label);
        assert.deepEqual(toJSON(label), { label: "RED", otherNames: [], kind: "label" });
        assert.strictEqual(label.toString(), JSON.stringify(toJSON(label)));
    });

    it("preserves overrides and settings through a plain class, an array and its elements", () => {
        const data = Object.fromEntries<unknown>([["label", "  red  "], ["other_names", ["  one ", " two "]]]);
        const group = fromJSON(Group, { labels: [data] }, { namingStrategy: new SnakeCaseNamingStrategy() });
        const [label] = group.labels;

        assert.instanceOf(label, Label);
        assert.strictEqual(label.text, "RED");
        assert.deepEqual(label.otherNames, ["one", "two"]);
    });

    it("calls a nested model's naming hook in FormData and appends to the provided form", () => {
        class Palette extends Serializable {

            public labels = [Label.fromString(JSON.stringify({ label: " red " }))];

        }

        const form = new FormData();
        form.append("existing", "yes");
        assert.strictEqual(new Palette().toFormData("palette", form), form);
        assert.deepEqual([...form.entries()], [["existing", "yes"], ["palette.labels[0].label", "RED"]]);
    });

    it("propagates exceptions from the nested model's error handler", () => {
        assert.throws(() => {
            fromJSON(Group, { labels: [{ label: 1 }] });
        }, TypeError, "Label.text is invalid");
    });

    it("keeps the full path across super calls and nested array elements", (context) => {
        const [strings] = getDeserializationStrategies(String);
        const spy = context.mock.method(strings, "deserialize");
        fromJSON(Group, { labels: [{ label: "a", otherNames: ["b", "c"] }, { label: "d" }] });

        assert.deepEqual(spy.mock.calls.map((call) => call.arguments[2].path), [
            "labels[0].text",
            "labels[0].otherNames[0]",
            "labels[0].otherNames[1]",
            "labels[1].text"
        ]);
    });
});

describe("Element overrides", () => {
    it("reports an invalid array once at the field boundary, including through super", () => {
        const label = Label.fromJSON({ otherNames: ["red"] });
        const { otherNames } = label;
        assert.throws(() => {
            label.fromJSON({ otherNames: ["blue", 42] });
        }, TypeError, "Label.otherNames is invalid");
        assert.strictEqual(label.otherNames, otherNames);
        assert.deepEqual(label.otherNames, ["red"]);
    });
});

describe("Standalone functions", () => {
    it("preserves plain object fields named like library methods", () => {
        const data = { fromJSON: "value", onWrongType: 2, getJsonPropertyName: false };
        assert.deepEqual(toJSON(data), data);
    });

    it("does not dispatch to unrelated methods on plain classes", () => {
        class Plain {

            @jsonProperty(String)
            public name: string = "";

            public fromJSON (): never {
                throw new Error(this.name);
            }

            public toJSON (): never {
                throw new Error(this.name);
            }

        }

        const value = fromJSON(Plain, { name: "red" });
        assert.deepEqual(toJSON(value), { name: "red" });
    });
});
