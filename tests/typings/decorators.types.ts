import { before, it } from "node:test";
import { compileConsumer, runConsumer } from "./ReadmeExample.js";

// Compile each module independently. Import their emitted JS into the same consumer process.
const models = `
    import { Serializable, SnakeCaseNamingStrategy, jsonIgnore, jsonName, jsonObject, jsonProperty,
        jsonLazyType, jsonConverter, bigIntConverter } from "ts-serializable";

    @jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
    export class Item {
        @jsonName("label") @jsonProperty(String) title = "";
        @jsonProperty(Number) itemId = 0;
        @jsonIgnore() internal = "private";
    }

    export function groupOf(Child: typeof Item) {
        class Group extends Serializable {
            @jsonProperty(Child) first = new Child();
            @jsonProperty([Child]) items: Item[] = [];
        }
        return Group;
    }

    export function alternativesOf(Child: typeof Item) {
        class Group extends Serializable {
            @jsonProperty(Account, Child) first: Account | Item = new Account();
            @jsonProperty([Account], [Child]) items: Account[] | Item[] = [];
        }
        return Group;
    }

    export class Account {
        @jsonConverter(bigIntConverter) id = 0n;
    }

    export function accountsOf(Child: typeof Account) {
        class Group extends Serializable {
            @jsonLazyType(() => [Child]) accounts: Account[] = [];
        }
        return Group;
    }

    export function subclassOf(Base: typeof Item) {
        class Derived extends Base {
            @jsonName("caption") override title = "";
        }
        return Derived;
    }
`;

before(() => {
    compileConsumer("standard", models, {});
    compileConsumer("legacy", models, { experimentalDecorators: true, emitDecoratorMetadata: false });
    compileConsumer("emitted", models, { experimentalDecorators: true, emitDecoratorMetadata: true, useDefineForClassFields: false });
});

const checkPair = `
    import assert from "node:assert/strict";
    import { fromJSON, toJSON, classToFormData, ErrorHandling, DeserializationError, MissingMemberHandling } from "ts-serializable";

    function check(parent, child) {
        const Group = parent.groupOf(child.Item);
        const item = { label: "Ada", item_id: 7 };
        const input = { first: item, items: [item] };
        const group = Group.fromJSON(input);
        assert.ok(group.first instanceof child.Item);
        assert.ok(group.items[0] instanceof child.Item);
        assert.deepEqual(group.toJSON(), input);
        assert.deepEqual(JSON.parse(JSON.stringify(Group.fromString(JSON.stringify(group)))), input);
        assert.deepEqual(Object.fromEntries(group.toFormData()), {
            "first.label": "Ada", "first.item_id": "7", "items[0].label": "Ada", "items[0].item_id": "7"
        });

        const Derived = parent.subclassOf(child.Item);
        const derived = fromJSON(Derived, { caption: "Lin", item_id: 9 });
        assert.equal(derived.title, "Lin");
        assert.deepEqual(toJSON(derived), { caption: "Lin", item_id: 9 });
        assert.equal(classToFormData(derived).get("caption"), "Lin");
        assert.deepEqual(toJSON(fromJSON(child.Item, item)), item);

        const Alternatives = parent.alternativesOf(child.Item);
        const restored = Alternatives.fromString(JSON.stringify(input), {
            missingMemberHandling: MissingMemberHandling.Error,
            errorHandling: ErrorHandling.ThrowAggregate
        });
        assert.ok(restored.first instanceof child.Item);
        assert.ok(restored.items[0] instanceof child.Item);
        assert.deepEqual(restored.toJSON(), input);

        const Accounts = parent.accountsOf(child.Account);
        const payload = { accounts: [{ id: "9007199254740993" }] };
        const accounts = Accounts.fromJSON(payload);
        assert.equal(accounts.accounts[0].id, 9007199254740993n);
        assert.deepEqual(accounts.toJSON(), payload);
        assert.equal(accounts.toFormData().get("accounts[0].id"), payload.accounts[0].id);
        const warnings = [];
        Accounts.fromJSON({ accounts: [{ id: 1 }] }, { onError: error => warnings.push(error) });
        assert.equal(warnings.length, 1);
        assert.ok(warnings[0] instanceof DeserializationError);
        assert.equal(warnings[0].path, "accounts[0].id");
        assert.throws(() => Accounts.fromJSON({ accounts: [{ id: 1 }] }, { errorHandling: ErrorHandling.ThrowAggregate }), error => {
            assert.ok(error instanceof AggregateError);
            assert.equal(error.errors.length, 1);
            assert.ok(error.errors[0] instanceof DeserializationError);
            assert.equal(error.errors[0].path, "accounts[0].id");
            return true;
        });
    }
`;

for (const mode of ["standard", "legacy", "emitted"]) {
    it(`runs ${mode} fields and classes without a metadata polyfill`, () => {
        runConsumer(`
            ${checkPair}
            const models = await import("./${mode}.mjs");
            check(models, models);
            assert.equal(Reflect.getMetadata, undefined);
        `);
    });
}

for (const [first, second] of [["standard", "legacy"], ["legacy", "standard"], ["standard", "emitted"], ["emitted", "standard"]]) {
    it(`supports mixed inheritance and nesting with ${first} loaded before ${second}`, () => {
        runConsumer(`
            ${checkPair}
            const first = await import("./${first}.mjs");
            const second = await import("./${second}.mjs");
            check(first, second);
            check(second, first);
        `);
    });
}

it("keeps emitted design:type available to another legacy decorator", () => {
    compileConsumer("external", `
        import { jsonProperty, jsonName } from "ts-serializable";

        function column(target: object, key: string | symbol): void {
            const read = Reflect.get(Reflect, "getMetadata");
            if (read("design:type", target, key) !== String) throw new Error("Missing design:type");
        }
        export class RecordModel {
            @column @jsonProperty(String) @jsonName("label") name: string = "";
        }
    `, { experimentalDecorators: true, emitDecoratorMetadata: true });

    // The consumer provides its own metadata hooks before importing either decorator convention.
    runConsumer(`
        import assert from "node:assert/strict";
        const types = new WeakMap();
        Reflect.metadata = (tag, type) => (target, key) => {
            if (tag === "design:type") types.set(target, { key, type });
        };
        Reflect.getMetadata = (tag, target, key) => {
            const entry = types.get(target);
            return tag === "design:type" && entry?.key === key ? entry.type : undefined;
        };
        const { RecordModel } = await import("./external.mjs");
        const { Item } = await import("./standard.mjs");
        const { fromJSON, toJSON } = await import("ts-serializable");
        assert.equal(fromJSON(RecordModel, { label: "Ada" }).name, "Ada");
        assert.equal(Reflect.getMetadata("design:type", RecordModel.prototype, "name"), String);
        assert.deepEqual(toJSON(new Item()), { label: "", item_id: 0 });
    `);
});
