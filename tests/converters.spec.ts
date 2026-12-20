/* eslint-disable max-classes-per-file */
import {
    ErrorHandling,
    type JsonConverter,
    ReferenceLoopHandling,
    Serializable,
    bigIntConverter,
    classToFormData,
    fromJSON,
    jsonConverter,
    jsonLazyType,
    jsonName,
    jsonProperty,
    mapConverter,
    setConverter,
    toJSON,
    urlConverter
} from "../src/index.js";
import { describe, it } from "node:test";
import { assert } from "chai";

class RecordModel {

    @jsonName("id")
    @jsonConverter(bigIntConverter)
    public recordId = 0n;

    @jsonConverter(mapConverter)
    public data = new Map<string, number>();

    @jsonConverter(setConverter)
    public tags = new Set<string>();

    @jsonConverter(urlConverter)
    public link = new URL("https://example.com/");

}

describe("Field converters", () => {
    it("round-trips plain models and preserves integers beyond Number precision", () => {
        const input = { id: "9007199254740993", data: [["x", 5]], tags: ["red"], link: "https://example.org/path" };
        const record = fromJSON(RecordModel, input);
        assert.strictEqual(record.recordId, 9007199254740993n);
        assert.strictEqual(record.data.get("x"), 5);
        assert.isTrue(record.tags.has("red"));
        assert.strictEqual(record.link.href, input.link);
        assert.deepEqual(toJSON(record), input);
        assert.strictEqual(classToFormData(record).get("id"), input.id);
        assert.strictEqual(classToFormData(record).get("data[0][1]"), "5");
    });

    it("collects converter failures and preserves previous values", () => {
        const record = new RecordModel();
        assert.throws(() => {
            fromJSON(record, { id: 5, data: [["missing"]], tags: "red", link: "bad" }, { errorHandling: ErrorHandling.ThrowAggregate });
        }, AggregateError, "recordId, data, tags, link");
        assert.strictEqual(record.recordId, 0n);
        assert.strictEqual(record.link.href, "https://example.com/");
    });

    it("uses the custom converter before built-in type strategies", () => {
        const enabled: JsonConverter<boolean, number> = {
            serialize: (value) => Number(value),
            deserialize: (value) => value === 1
        };
        class Switch extends Serializable {

            @jsonProperty(Boolean)
            @jsonConverter(enabled)
            public enabled = false;

        }

        const model = Switch.fromJSON({ enabled: 1 });
        assert.isTrue(model.enabled);
        assert.strictEqual(model.toString(), "{\"enabled\":1}");
        assert.strictEqual(model.toFormData().get("enabled"), "1");
    });
});

class Tree extends Serializable {

    @jsonLazyType(() => [Tree])
    public children: Tree[] = [];

    // eslint-disable-next-line @typescript-eslint/no-use-before-define -- exercise an actual forward reference
    @jsonLazyType(() => Details, null)
    public details: Details | null = null;

}

class Details {

    @jsonLazyType(() => Tree, null)
    public parent: Tree | null = null;

}

describe("Lazy models", () => {
    it("resolves mutual references only after both declarations exist", () => {
        const tree = Tree.fromJSON({ children: [{}], details: { parent: { details: null } } });
        assert.instanceOf(tree.children[0], Tree);
        assert.instanceOf(tree.details, Details);
        assert.instanceOf(tree.details.parent, Tree);
        assert.isNull(tree.details.parent.details);
    });

    it("distinguishes a cycle from a shared child and honors each input policy", () => {
        const tree = new Tree();
        const leaf = new Tree();
        tree.children = [leaf, tree, leaf];
        const copy = Tree.fromJSON(tree);
        assert.strictEqual(copy.children[1], copy);
        const ignored = Tree.fromJSON(tree, { referenceLoopHandling: ReferenceLoopHandling.Ignore });
        assert.lengthOf(ignored.children, 2);
    });

    it("reports the exact back edge instead of overflowing the stack", () => {
        const tree = new Tree();
        tree.children = [new Tree(), tree];
        const settings = { referenceLoopHandling: ReferenceLoopHandling.Error };
        assert.throws(() => {
            Tree.fromJSON(tree, { ...settings, errorHandling: ErrorHandling.ThrowAggregate });
        }, AggregateError, "children[1]");
        const copy = Tree.fromJSON(tree, { ...settings, errorHandling: ErrorHandling.Ignore });
        assert.lengthOf(copy.children, 1);
    });
});
