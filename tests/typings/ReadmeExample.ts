import { after, before } from "node:test";
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { assert } from "chai";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { tmpdir } from "node:os";
import ts from "typescript";

const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
const consumer = mkdtempSync(join(tmpdir(), "ts-serializable-consumer-"));
const options: ts.CompilerOptions = {
    strict: true,
    module: ts.ModuleKind.NodeNext,
    target: ts.ScriptTarget.ES2022,
    types: []
};

after(() => {
    rmSync(consumer, { recursive: true, force: true });
});

before(() => {
    const npm = process.env.npm_execpath;
    if (npm === void 0) {
        throw new Error("Run the consumer tests with npm run test:package");
    }
    // With Husky disabled, npm 10 can prepend prepare output to the filename without a newline.
    const env = { ...process.env };
    env.HUSKY = "0";
    execFileSync(process.execPath, [npm, "pack", "--silent", "--ignore-scripts", "--pack-destination", consumer], { env });
    const archives = readdirSync(consumer).filter((name) => name.endsWith(".tgz"));
    assert.lengthOf(archives, 1, "npm pack must produce exactly one tarball");
    // Install the tarball alone so the test cannot rely on undeclared peer dependencies.
    writeFileSync(join(consumer, "package.json"), "{}");
    execFileSync(process.execPath, [
        npm,
        "install",
        "--offline",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        join(consumer, archives[0])
    ], { cwd: consumer });
});

export const example = (heading: string): string => {
    const [, rest = ""] = readme.split(heading);
    const [section] = rest.split(/^#+ /mu);
    const code = (/^```typescript\r?\n(?<code>.*?)^```/msu).exec(section)?.groups?.code;
    if (code === void 0 || code.trim() === "") {
        throw new Error(`Missing TypeScript example after ${heading}`);
    }
    return code;
};

export const compileConsumer = (name: string, source: string, overrides: ts.CompilerOptions): void => {
    const file = join(consumer, `${name}.mts`);
    writeFileSync(file, source);
    const settings = { ...options, ...overrides };
    const host = ts.createCompilerHost(settings);
    const program = ts.createProgram([file], settings, host);
    const diagnostics = ts.getPreEmitDiagnostics(program);
    if (diagnostics.length > 0) {
        assert.fail(ts.formatDiagnostics(diagnostics, host));
    }
    if (settings.noEmit !== true) {
        assert.isFalse(program.emit().emitSkipped);
    }
};

export const runConsumer = (source: string): void => {
    execFileSync(process.execPath, ["--input-type=module", "--eval", source], { cwd: consumer });
};

export const assertCompiles = (source: string, run = false): void => {
    compileConsumer("example", source, { noEmit: !run });
    if (run) {
        execFileSync(process.execPath, ["example.mjs"], { cwd: consumer });
    }
};
