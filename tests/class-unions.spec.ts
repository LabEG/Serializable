/* eslint-disable max-classes-per-file */
import {
    ErrorHandling,
    MissingMemberHandling,
    Serializable,
    SnakeCaseNamingStrategy,
    fromJSON,
    jsonName,
    jsonObject,
    jsonProperty
} from "../src/index.js";
import { describe, it } from "node:test";
import { assert } from "chai";

class Email {

    @jsonProperty(String)
    public email = "";

}

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
class Phone extends Serializable {

    @jsonName("number")
    @jsonProperty(String)
    public digits = "";

    @jsonProperty(Number)
    public countryCode = 0;

}

class Contacts extends Serializable {

    @jsonProperty(Email, Phone)
    public primary: Email | Phone = new Email();

    @jsonProperty([Email], [Phone])
    public list: Email[] | Phone[] = [];

    @jsonProperty(String, Email, Date)
    public updated: string | Email | Date = "";

}

const settings = { missingMemberHandling: MissingMemberHandling.Error, errorHandling: ErrorHandling.ThrowAggregate };

describe("Class alternatives", () => {
    it("matches aliases and naming strategies when unknown members are errors", () => {
        const primary = Object.fromEntries<unknown>([["number", "123"], ["country_code", 44]]);
        const contact = fromJSON(Contacts, { primary }, settings);
        assert.instanceOf(contact.primary, Phone);
        assert.strictEqual(contact.primary.digits, "123");
        assert.strictEqual(contact.primary.countryCode, 44);
    });

    it("keeps declaration order for partial or ambiguous records", () => {
        assert.instanceOf(Contacts.fromJSON({ primary: {} }, settings).primary, Email);
        assert.instanceOf(Contacts.fromJSON({ primary: { number: "123" } }).primary, Email);
        assert.instanceOf(Contacts.fromJSON({ primary: { digits: "456" } }, settings).primary, Phone);
    });

    it("reports one mismatch at the owning field and leaves the previous value intact", () => {
        const paths: string[] = [];
        const model = new Contacts();
        const { primary } = model;
        model.fromJSON({ primary: { unknown: true } }, {
            missingMemberHandling: MissingMemberHandling.Error,
            onError: (error) => {
                paths.push(error.path);
            }
        });
        assert.strictEqual(model.primary, primary);
        assert.deepEqual(paths, ["primary"]);
    });

    it("selects a whole array alternative, not a different class per element", () => {
        const model = Contacts.fromJSON({ list: [{}, { number: "555" }] }, settings);
        assert.instanceOf(model.list[0], Phone);
        assert.instanceOf(model.list[1], Phone);
        assert.strictEqual(model.list[1].digits, "555");
        const { list } = model;
        assert.throws(() => {
            model.fromJSON({ list: [{ email: "a" }, { number: "123" }] }, settings);
        }, AggregateError, "list");
        assert.strictEqual(model.list, list);
    });
});

describe("Existing instances", () => {
    it("still maps a compatible DTO to a nullable model when no other class matches", () => {
        class Source {

            public number = "123";

        }

        const contacts = new Contacts();
        jsonProperty(Phone, null)(contacts, "primary");
        contacts.fromJSON({ primary: new Source() }, settings);
        assert.instanceOf(contacts.primary, Phone);
        assert.strictEqual(contacts.primary.digits, "123");
    });

    it("distinguishes a Date instance from an ISO string without parsing strings ahead of order", () => {
        const updated = new Date(42);
        const model = Contacts.fromJSON({ updated });
        assert.instanceOf(model.updated, Date);
        assert.notStrictEqual(model.updated, updated);
        assert.strictEqual(model.updated.getTime(), 42);
        assert.strictEqual(Contacts.fromString(JSON.stringify(model)).updated, updated.toISOString());
    });

    it("copies an existing model as its declared type rather than the first unrelated class", () => {
        const phone = Phone.fromJSON({ number: "777" });
        const model = Contacts.fromJSON({ primary: phone, list: [phone] });
        assert.instanceOf(model.primary, Phone);
        assert.notStrictEqual(model.primary, phone);
        assert.strictEqual(model.primary.digits, "777");
        assert.instanceOf(model.list[0], Phone);
        assert.notStrictEqual(model.list[0], phone);
    });
});

describe("Inherited alternatives", () => {
    class WorkPhone extends Phone {

        @jsonProperty(String)
        public extension = "";

    }

    class Book extends Serializable {

        @jsonProperty(Phone, WorkPhone)
        public primary: Phone | WorkPhone = new Phone();

        @jsonProperty([Phone], [WorkPhone])
        public list: Phone[] | WorkPhone[] = [];

        @jsonProperty([Phone, WorkPhone])
        public mixed: (Phone | WorkPhone)[] = [];

    }

    for (const options of [{}, settings]) {
        it(`prefers exact runtime types to earlier base classes with ${JSON.stringify(options)}`, () => {
            const phone = WorkPhone.fromJSON({ number: "123", extension: "5" });
            const book = Book.fromJSON({ primary: phone, list: [phone], mixed: [new Phone(), phone] }, options);
            for (const copy of [book.primary, book.list[0], book.mixed[1]]) {
                assert.instanceOf(copy, WorkPhone);
                assert.strictEqual(copy.extension, "5");
                assert.notStrictEqual(copy, phone);
            }
            assert.notInstanceOf(book.mixed[0], WorkPhone);
        });
    }

    it("keeps declaration order for plain input and supports an explicitly requested base projection", () => {
        const phone = WorkPhone.fromJSON({ number: "123", extension: "5" });
        assert.notInstanceOf(Book.fromJSON({ primary: phone.toJSON() }).primary, WorkPhone);
        const projected = Contacts.fromJSON({ primary: phone });
        assert.instanceOf(projected.primary, Phone);
        assert.strictEqual(projected.primary.digits, "123");
    });
});
