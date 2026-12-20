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

describe("Converted plain copies", () => {
    it("copies converted fields on a plain class without decoding in-memory values as wire data", () => {
        const record = fromJSON(RecordModel, { id: "9007199254740993", tags: ["red"], link: "https://example.org/" });
        record.data.set("x", 5);
        const copy = fromJSON(RecordModel, record, { errorHandling: ErrorHandling.ThrowAggregate });
        assert.deepEqual(toJSON(copy), toJSON(record));
        copy.data.clear();
        copy.tags.clear();
        copy.link.pathname = "/changed";
        assert.strictEqual(record.data.get("x"), 5);
        assert.isTrue(record.tags.has("red"));
        assert.strictEqual(record.link.pathname, "/");
    });
});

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

class Product extends Serializable {

    @jsonName("cents")
    @jsonConverter({ serialize: (price: number) => price * 100, deserialize: (value) => Number(value) / 100 })
    public price = 0;

}

describe("Converted model copies", () => {
    it("does not swallow output converter exceptions", () => {
        const model = new Product();
        jsonConverter({
            serialize: (): never => {
                throw new Error("cannot encode");
            },
            deserialize: Number
        })(model, "price");
        assert.throws(() => {
            model.toJSON();
        }, "cannot encode");
        assert.throws(() => {
            model.toFormData();
        }, "cannot encode");
    });

    it("does not divide an already converted amount again, including inside arrays", () => {
        class Order extends Serializable {

            @jsonProperty([Product])
            public items: Product[] = [];

        }

        const original = Order.fromJSON({ items: [{ cents: 2500 }] });
        const copy = Order.fromJSON(original, { errorHandling: ErrorHandling.ThrowAggregate });
        assert.strictEqual(copy.items[0].price, 25);
        assert.notStrictEqual(copy.items[0], original.items[0]);
        assert.strictEqual(Product.fromJSON({ price: 2500 }).price, 25);
        assert.strictEqual(Product.fromJSON(original.items[0].toJSON()).price, 25);
    });

    it("does not share mutable entries returned by collection converters", () => {
        class Inventory extends Serializable {

            @jsonConverter(mapConverter)
            public items = new Map<string, { count: number }>();

        }

        const source = Inventory.fromJSON({ items: [["red", { count: 2 }]] });
        const copy = Inventory.fromJSON(source, { errorHandling: ErrorHandling.ThrowAggregate });
        const entry = copy.items.get("red");
        assert.isDefined(entry);
        entry.count = 4;
        assert.strictEqual(source.items.get("red")?.count, 2);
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
