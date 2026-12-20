/* eslint-disable max-classes-per-file */
import {
    DefaultValueHandling,
    DeserializationError,
    ErrorHandling,
    LogLevels,
    MissingMemberHandling,
    NullValueHandling,
    Serializable,
    fromJSON,
    jsonName,
    jsonObject,
    jsonProperty
} from "../src/index.js";
import { describe, it } from "node:test";
import { assert } from "chai";

class Address {

    @jsonName("zip")
    @jsonProperty(Number)
    public zipCode = 0;

}

class Member extends Serializable {

    @jsonProperty([Address])
    public addresses: Address[] = [];

    public override fromJSON (...args: Parameters<Serializable["fromJSON"]>): this {
        return super.fromJSON(...args);
    }

}

class Directory extends Serializable {

    @jsonProperty([Member])
    public users: Member[] = [];

    @jsonProperty([Number])
    public scores: number[] = [];

    @jsonProperty(String)
    public title = "";

}

const invalid = { users: [{}, {}, { addresses: [{ zip: "bad" }] }], scores: [1, false, "bad"], title: "valid" };
const aggregate = { errorHandling: ErrorHandling.ThrowAggregate };

const errorsOf = (run: () => void): DeserializationError[] => {
    try {
        run();
    } catch (error) {
        assert.instanceOf(error, AggregateError);
        const issues: unknown[] = error.errors;
        return issues.map((issue) => {
            assert.instanceOf(issue, DeserializationError);
            return issue;
        });
    }
    throw new Error("Expected an AggregateError");
};

describe("Deserialization error handling", () => {
    it("throws once after processing nested overrides, array elements and subsequent valid fields", (context) => {
        const warn = context.mock.method(console, "warn", () => void 0);
        const model = Directory.fromJSON({ scores: [5] });
        const onError = context.mock.fn();
        const errors = errorsOf(() => {
            model.fromJSON(invalid, { ...aggregate, onError });
        });
        assert.deepEqual(errors.map((error) => [error.path, error.expectedTypes, error.actualType]), [
            ["users[2].addresses[0].zipCode", ["Number"], "string"],
            ["scores[1]", ["Number"], "boolean"],
            ["scores[2]", ["Number"], "string"]
        ]);
        assert.strictEqual(model.title, "valid");
        assert.deepEqual(model.scores, [5]);
        assert.strictEqual(onError.mock.callCount(), 0);
        assert.strictEqual(warn.mock.callCount(), 0);
    });

    it("bypasses both onError and console.warn in Ignore mode", (context) => {
        const warn = context.mock.method(console, "warn", () => void 0);
        const onError = context.mock.fn();
        const model = Directory.fromJSON(invalid, { errorHandling: ErrorHandling.Ignore, onError });
        assert.strictEqual(model.users[2].addresses[0].zipCode, 0);
        assert.deepEqual(model.scores, []);
        assert.strictEqual(model.title, "valid");
        assert.strictEqual(warn.mock.callCount(), 0);
        assert.strictEqual(onError.mock.callCount(), 0);
    });

    it("applies the same mode to unknown keys and field mismatches in plain models", () => {
        const settings = { ...aggregate, missingMemberHandling: MissingMemberHandling.Error };
        const address = fromJSON(Address, { zip: 101 }, settings);
        assert.strictEqual(address.zipCode, 101);
        const errors = errorsOf(() => {
            fromJSON(address, { zipCode: false, extra: true }, settings);
        });
        assert.deepEqual(errors.map((error) => error.path), ["zipCode", "extra"]);
        assert.strictEqual(address.zipCode, 101);
        const ignored = { ...settings, errorHandling: ErrorHandling.Ignore };
        assert.strictEqual(fromJSON(address, { zipCode: 2, extra: true }, ignored).zipCode, 2);
    });
});

const recordScope = (calls: string[], scope: string) => (error: DeserializationError): void => {
    calls.push(`${scope}:${error.path}`);
};

describe("Rejected assignments", () => {
    it("reports frozen properties for both normal writes and default population", () => {
        const target = Object.freeze(new Address());
        const issues = errorsOf(() => {
            fromJSON(target, { zip: 44 }, aggregate);
        });
        assert.strictEqual(issues[0].reason, "is not writable");
        assert.strictEqual(issues[0].path, "zipCode");
        const missing = errorsOf(() => {
            fromJSON(target, {}, { ...aggregate, defaultValueHandling: DefaultValueHandling.Populate });
        });
        assert.strictEqual(missing[0].reason, "is not writable");
        assert.strictEqual(target.zipCode, 0);
    });
});

describe("Warning callbacks", () => {
    it("reports full paths through a nested override and a plain class instead of logging", (context) => {
        const warn = context.mock.method(console, "warn", () => void 0);
        const errors: DeserializationError[] = [];
        const model = Directory.fromJSON(invalid, {
            onError: (error) => {
                errors.push(error);
            }
        });

        assert.instanceOf(errors[0], DeserializationError);
        assert.deepEqual(errors.map((error) => error.path), ["users[2].addresses[0].zipCode", "scores[1]"]);
        assert.deepEqual(errors[0].expectedTypes, ["Number"]);
        assert.strictEqual(errors[0].actualType, "string");
        assert.strictEqual(errors[0].reason, "is invalid");
        assert.strictEqual(model.title, "valid");
        assert.strictEqual(warn.mock.callCount(), 0);
    });

    it("resolves call, class and global handlers without leaking overrides", (context) => {
        const previous = Serializable.defaultSettings.onError;
        context.after(() => {
            Serializable.defaultSettings.onError = previous;
        });
        const calls: string[] = [];
        Serializable.defaultSettings.onError = recordScope(calls, "global");
        @jsonObject({ onError: recordScope(calls, "class") })
        class CustomDirectory extends Directory {}

        CustomDirectory.fromJSON({ users: invalid.users }, { onError: recordScope(calls, "call"), logLevel: LogLevels.None });
        CustomDirectory.fromString(JSON.stringify({ users: invalid.users }));
        fromJSON(Address, { zip: false });
        assert.deepEqual(calls, ["call:users[2].addresses[0].zipCode", "class:users[2].addresses[0].zipCode", "global:zipCode"]);
    });

    it("uses the nearest decorated class unless a call supplies its own handler", () => {
        const calls: string[] = [];
        @jsonObject({ onError: recordScope(calls, "child") })
        class CustomAddress extends Address {}

        @jsonObject({ onError: recordScope(calls, "parent") })
        class Request extends Member {}
        const request = new Request();
        jsonProperty([CustomAddress])(request, "addresses");
        request.fromJSON(invalid.users[2]);
        request.fromJSON(invalid.users[2], { onError: recordScope(calls, "call") });
        assert.deepEqual(calls, ["child:addresses[0].zipCode", "call:addresses[0].zipCode"]);
    });
});

describe("AggregateError boundaries", () => {
    it("aggregates even one invalid root and resets state between calls", () => {
        const member = new Member();
        const errors = errorsOf(() => {
            member.fromString("null", aggregate);
        });
        assert.lengthOf(errors, 1);
        assert.strictEqual(errors[0].path, "$");
        assert.strictEqual(errors[0].actualType, "null");
        assert.strictEqual(member.fromJSON({}, aggregate), member);
        assert.throws(() => {
            Member.fromString("{", { errorHandling: ErrorHandling.Ignore });
        }, SyntaxError);
    });

    it("reports only final mismatches after trying array alternatives", () => {
        class Values extends Serializable {

            @jsonProperty([Number], [String])
            public values: number[] | string[] = [];

        }

        const model = Values.fromJSON({ values: ["a", "b"] }, aggregate);
        const errors = errorsOf(() => {
            model.fromJSON({ values: [1, "two"] }, aggregate);
        });
        assert.deepEqual(errors.map((error) => error.path), ["values"]);
        assert.deepEqual(model.values, ["a", "b"]);
    });
});

describe("Nested errors in array alternatives", () => {
    class Values extends Serializable {

        @jsonProperty([Address], [Object, Number])
        public values: (object | number)[] = [];

    }

    it("does not report nested errors from a rejected alternative", (context) => {
        const warn = context.mock.method(console, "warn", () => void 0);
        const onError = context.mock.fn();
        const fallback = { values: [{ zip: "bad" }, 2] };
        assert.deepEqual(Values.fromJSON(fallback, aggregate).values, fallback.values);
        assert.deepEqual(Values.fromJSON(fallback).values, fallback.values);
        Values.fromJSON(fallback, { onError });
        assert.strictEqual(onError.mock.callCount(), 0);
        assert.strictEqual(warn.mock.callCount(), 0);
    });

    it("only reports nested errors from the selected array alternative", (context) => {
        const warn = context.mock.method(console, "warn", () => void 0);
        const onError = context.mock.fn();
        Values.fromJSON({ values: [{ zip: "bad" }] }, { onError });
        assert.strictEqual(onError.mock.callCount(), 1);
        assert.strictEqual(warn.mock.callCount(), 0);
        assert.throws(() => {
            Values.fromJSON({ values: [{ zip: "bad" }] }, aggregate);
        }, AggregateError, "values[0].zipCode");
    });
});

@jsonObject({ nullValueHandling: NullValueHandling.Ignore, errorHandling: ErrorHandling.Ignore })
class Options extends Serializable {

    @jsonProperty(String, null)
    public title: string | null = "initial";

}

describe("Input settings", () => {
    it("resolves operation flags before class defaults, including zero and null values", () => {
        const model = Options.fromJSON({ title: null });
        assert.strictEqual(model.title, "initial");
        model.fromJSON({ title: null }, { nullValueHandling: NullValueHandling.Include });
        assert.isNull(model.title);
        model.fromJSON({}, { defaultValueHandling: DefaultValueHandling.Populate });
        assert.strictEqual(model.title, "initial");
    });

    it("resolves operation, root class and global policies without leaking between calls", (context) => {
        const previous = Serializable.defaultSettings.errorHandling;
        context.after(() => {
            Serializable.defaultSettings.errorHandling = previous;
        });
        Serializable.defaultSettings.errorHandling = ErrorHandling.ThrowAggregate;
        const log = context.mock.method(console, "warn", () => void 0);
        const model = Options.fromJSON({ title: 9 });
        assert.throws(() => {
            Member.fromJSON(invalid.users[2]);
        }, AggregateError, "addresses[0].zipCode");
        assert.strictEqual(log.mock.callCount(), 0);
        model.fromJSON({ title: 9 }, { errorHandling: ErrorHandling.Warning });
        model.fromJSON({ title: 9 });
        assert.strictEqual(log.mock.callCount(), 1);
    });

    it("filters warnings, not aggregate errors, by log level", (context) => {
        const log = context.mock.method(console, "warn", () => void 0);
        const options = { errorHandling: ErrorHandling.Warning, logLevel: LogLevels.Error };
        Options.fromJSON({ title: 9 }, options);
        assert.throws(() => {
            Options.fromJSON({ title: 9 }, { ...aggregate, logLevel: LogLevels.None });
        }, AggregateError, "title");
        assert.strictEqual(log.mock.callCount(), 0);
    });
});
