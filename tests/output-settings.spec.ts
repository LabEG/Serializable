/* eslint-disable max-classes-per-file */
import {
    ArrayFormat,
    DateFormatHandling,
    DefaultValueHandling,
    ErrorHandling,
    NullValueHandling,
    ReferenceLoopHandling,
    Serializable,
    SnakeCaseNamingStrategy,
    classToFormData,
    jsonConverter,
    jsonName,
    jsonObject,
    jsonProperty,
    toJSON
} from "../src/index.js";
import { describe, it } from "node:test";
import { assert } from "chai";

@jsonObject({ nullValueHandling: NullValueHandling.Ignore })
class EventModel extends Serializable {

    @jsonProperty(Date)
    public createdAt = new Date(0);

    @jsonProperty(Number)
    public count = 0;

    @jsonProperty(String, null)
    public note: string | null = null;

}

describe("Output settings", () => {
    it("applies overrides for one operation, including when nested in a plain object", () => {
        const event = new EventModel();
        const options = { namingStrategy: new SnakeCaseNamingStrategy(), nullValueHandling: NullValueHandling.Include };
        const data = toJSON({ event }, options);
        assert.hasAllKeys(data.event, ["created_at", "count", "note"]);
        assert.hasAllKeys(event.toJSON(), ["createdAt", "count"]);
        assert.strictEqual(event.toJSON().createdAt, event.createdAt);
        assert.notInclude(JSON.stringify({ event }), "note");
    });

    it("ignores initialized defaults only when requested and repopulates absent fields", () => {
        const event = EventModel.fromJSON({ count: 7 });
        const settings = { defaultValueHandling: DefaultValueHandling.IgnoreAndPopulate };
        assert.deepEqual(event.toJSON(settings), { count: 7 });
        assert.deepEqual([...event.toFormData("", new FormData(), settings).keys()], ["count"]);
        event.fromJSON({}, { defaultValueHandling: DefaultValueHandling.Ignore });
        assert.strictEqual(event.count, 7);
        event.fromJSON({}, settings);
        assert.strictEqual(event.count, 0);
        assert.deepEqual(event.toJSON(settings), {});
    });
});

describe("Output conversions", () => {
    it("keeps the last JSON alias and appends every FormData field when aliases collide", () => {
        const model = Object.assign(new Serializable(), { first: 1, second: 2 });
        jsonName("value")(model, "first");
        jsonName("value")(model, "second");
        assert.deepEqual(model.toJSON(), { value: 2 });
        assert.deepEqual(model.toFormData().getAll("value"), ["1", "2"]);
    });

    it("round-trips Microsoft timestamps including negative dates and formats arrays in FormData", () => {
        const settings = { dateFormatHandling: DateFormatHandling.MicrosoftDateFormat };
        const event = EventModel.fromJSON({ createdAt: "/Date(-123)/" }, settings);
        assert.strictEqual(event.createdAt.getTime(), -123);
        assert.strictEqual(event.toJSON(settings).createdAt, "/Date(-123)/");
        const values = { times: [event.createdAt, new Date(0)] };
        assert.deepEqual(toJSON(values, settings).times, ["/Date(-123)/", "/Date(0)/"]);
        assert.deepEqual(classToFormData(values, "", new FormData(), settings).getAll("times"), ["/Date(-123)/", "/Date(0)/"]);
        assert.throws(() => {
            EventModel.fromJSON({ createdAt: "/Date(not-a-number)/" }, { ...settings, errorHandling: ErrorHandling.ThrowAggregate });
        }, AggregateError, "createdAt");
    });

    it("serializes converters on nested plain objects even when the field name is unchanged", () => {
        class Money {

            @jsonConverter({ serialize: (value: number) => value * 100, deserialize: (value) => Number(value) / 100 })
            public price = 3;

        }

        const item = new Money();
        const order = Object.assign(new Serializable(), { item });
        assert.deepEqual(order.toJSON(), { item: { price: 300 } });
        assert.deepEqual(JSON.parse(JSON.stringify(order)), { item: { price: 300 } });
        assert.strictEqual(item.price, 3);
    });
});

describe("FormData array formats", () => {
    for (const [arrayFormat, keys] of [
        [ArrayFormat.Auto, ["tags", "tags", "rows[0].id"]],
        [ArrayFormat.Repeat, ["tags", "tags", "rows.id"]],
        [ArrayFormat.Indices, ["tags[0]", "tags[1]", "rows[0].id"]],
        [ArrayFormat.Brackets, ["tags[]", "tags[]", "rows[].id"]]
    ] as const) {
        it(`uses ${ArrayFormat[arrayFormat]} keys and preserves field order`, () => {
            const form = classToFormData({ tags: ["a", "b"], rows: [{ id: 1 }] }, "", new FormData(), { arrayFormat });
            assert.deepEqual([...form.keys()], [...keys]);
            assert.deepEqual([...form.values()], ["a", "b", "1"]);
        });
    }
});

class Branch extends Serializable {

    public title = "node";

    public children: Branch[] = [];

}

describe("Reference handling", () => {
    it("emits markers only for ancestors and keeps shared siblings", () => {
        const root = new Branch();
        const leaf = new Branch();
        root.children = [leaf, root, leaf];
        const data = JSON.parse(JSON.stringify(root)) as { children: object[] };
        assert.deepEqual(data.children, [leaf.toJSON(), { $ref: "$" }, leaf.toJSON()]);
        const form = root.toFormData();
        assert.strictEqual(form.get("children[1].$ref"), "$");
        assert.strictEqual(form.get("children[2].title"), "node");
    });

    it("omits or rejects a cycle according to the current operation", () => {
        const root = new Branch();
        root.children = [root];
        const ignore = { referenceLoopHandling: ReferenceLoopHandling.Ignore };
        const reject = { referenceLoopHandling: ReferenceLoopHandling.Error };
        assert.deepEqual(root.toJSON(ignore), { title: "node", children: [] });
        assert.deepEqual([...root.toFormData("", new FormData(), ignore).keys()], ["title"]);
        assert.throws(() => {
            root.toJSON(reject);
        }, TypeError, "children[0]");
        assert.throws(() => {
            root.toFormData("", new FormData(), reject);
        }, TypeError, "children[0]");
    });

    it("detects cycles in plain objects and nested arrays", () => {
        const values: unknown[] = [];
        values.push(values);
        const plain = { values };
        assert.deepEqual(toJSON(plain), { values: [{ $ref: "$.values" }] });
        assert.strictEqual(classToFormData(plain).get("values[0].$ref"), "values");
    });
});

describe("Shared output branches", () => {
    @jsonObject({ dateFormatHandling: DateFormatHandling.MicrosoftDateFormat })
    class Microsoft {

        public dates: Date[] = [];

    }

    it("formats a shared array in its owner's context regardless of key order", () => {
        const dates = [new Date(0)];
        const iso = { dates };
        const ms = Object.assign(new Microsoft(), { dates });
        for (const input of [{ iso, ms }, { ms, iso }]) {
            const output = toJSON(input);
            assert.deepEqual(output.iso, { dates });
            assert.deepEqual(output.ms, { dates: ["/Date(0)/"] });
        }
    });

    it("does not reuse path-specific reference markers under a different parent", () => {
        const child = new Branch();
        child.children.push(child);
        const output = toJSON({ left: child, right: child });
        assert.deepEqual(output.left, { title: "node", children: [{ $ref: "$.left" }] });
        assert.deepEqual(output.right, { title: "node", children: [{ $ref: "$.right" }] });
    });
});

describe("Nested custom JSON hooks", () => {
    class Node extends Serializable {

        public next: Node | null = null;

        public override toJSON (...args: Parameters<Serializable["toJSON"]>): Record<string, unknown> {
            return { ...super.toJSON(...args), kind: "node" };
        }

    }

    it("keeps the active root through super.toJSON and applies the override once per node", () => {
        const first = new Node();
        first.next = new Node();
        first.next.next = first;
        assert.deepEqual(JSON.parse(JSON.stringify(first)), { next: { next: { $ref: "$" }, kind: "node" }, kind: "node" });
    });

    it("rejects or omits indirect back edges and clears context after a throw", () => {
        const first = new Node();
        first.next = new Node();
        first.next.next = first;
        assert.throws(() => {
            first.toJSON({ referenceLoopHandling: ReferenceLoopHandling.Error });
        }, TypeError, "$.next.next");
        const output = first.toJSON({ referenceLoopHandling: ReferenceLoopHandling.Ignore });
        assert.deepEqual(output, { next: { kind: "node" }, kind: "node" });
        first.next.next = null;
        assert.deepEqual(first.next.toJSON(), { next: null, kind: "node" });
    });
});
