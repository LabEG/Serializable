/* eslint-disable max-classes-per-file, no-console */
import "reflect-metadata";
import assert from "node:assert/strict";
import { cpus } from "node:os";
import { pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";

const entry = process.argv[2] ? pathToFileURL(process.argv[2]) : new URL("../dist/index.js", import.meta.url);
const {
    Serializable,
    fromJSON,
    toJSON,
    jsonProperty,
    CamelCaseNamingStrategy,
    KebabCaseNamingStrategy,
    PascalCaseNamingStrategy,
    SnakeCaseNamingStrategy
} = await import(entry.href);

class Person extends Serializable {

    userId = 0;

    firstName = "";

}

class PlainPerson {

    userId = 0;

    firstName = "";

}

for (const model of [Person, PlainPerson]) {
    jsonProperty(Number)(model.prototype, "userId");
    jsonProperty(String)(model.prototype, "firstName");
}

class Team extends Serializable {

    owner = null;

    members = [];

    scores = [];

}

jsonProperty(Person)(Team.prototype, "owner");
jsonProperty([Person])(Team.prototype, "members");
jsonProperty([Number])(Team.prototype, "scores");

const person = { userId: 7, firstName: "Ada" };
const dto = Person.fromJSON(person);
const plain = fromJSON(PlainPerson, person);
const nested = { owner: person, members: [person, person] };
const scores = { scores: [...Array(100).keys()] };
const members = { members: Array.from({ length: 10 }, () => person) };
const median = (values) => values.sort((left, right) => left - right)[Math.floor(values.length / 2)];

// Measure live data separately: the timed loop does not retain every result or force GC.
const liveHeap = (count, run) => {
    global.gc();
    const before = process.memoryUsage().heapUsed;
    const results = Array.from({ length: count }, run);
    global.gc();
    const delta = process.memoryUsage().heapUsed - before;
    assert.ok(results.at(-1));
    return delta / 1024 / 1024;
};

const checkPerson = (value) => assert.deepEqual({ ...value }, person);
const measure = (name, run, { count = 100000, verify = checkPerson } = {}) => {
    const sample = () => {
        let last = null;
        const start = performance.now();
        for (let index = 0; index < count; index += 1) {
            last = run();
        }
        const elapsed = performance.now() - start;
        verify(last);
        return elapsed;
    };
    sample();
    sample();
    const times = Array.from({ length: 5 }, sample);
    const heap = Array.from({ length: 3 }, () => liveHeap(count, run));
    return { name, count, ms: median(times).toFixed(2), liveMiB: median(heap).toFixed(2) };
};

const rows = [
    measure("Person.fromJSON", () => Person.fromJSON(person)),
    measure("fromJSON(PlainPerson)", () => fromJSON(PlainPerson, person)),
    measure("person.toJSON", () => dto.toJSON()),
    measure("toJSON(plain)", () => toJSON(plain)),
    measure("nested DTO", () => Team.fromJSON(nested), {
        count: 10000,
        verify: (value) => {
            assert.ok(value.owner instanceof Person);
            checkPerson(value.members[1]);
        }
    }),
    measure("number[100]", () => Team.fromJSON(scores), {
        count: 1000,
        verify: (value) => assert.deepEqual(value.scores, scores.scores)
    }),
    measure("Person[10]", () => Team.fromJSON(members), {
        count: 1000,
        verify: (value) => {
            assert.ok(value.members[9] instanceof Person);
            checkPerson(value.members[9]);
        }
    })
];

for (const Strategy of [CamelCaseNamingStrategy, KebabCaseNamingStrategy, PascalCaseNamingStrategy, SnakeCaseNamingStrategy]) {
    const settings = { namingStrategy: new Strategy() };
    const input = Object.fromEntries(Object.entries(person).map(([key, value]) => [settings.namingStrategy.toJsonName(key), value]));
    rows.push(measure(Strategy.name, () => Person.fromJSON(input, settings)));
}

console.log(process.version, process.platform, process.arch, cpus()[0].model, entry.href);
console.table(rows);
