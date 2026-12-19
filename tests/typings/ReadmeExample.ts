import { after, before } from "node:test";
import { join, resolve } from "node:path";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { assert } from "chai";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import ts from "typescript";

const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");
const consumer = mkdtempSync(join(tmpdir(), "ts-serializable-consumer-"));
const file = join(consumer, "example.mts");
const options: ts.CompilerOptions = {
    strict: true,
    experimentalDecorators: true,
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
    const archive = execFileSync(process.execPath, [npm, "pack", "--silent", "--ignore-scripts", "--pack-destination", consumer], {
        encoding: "utf8"
    }).trim();
    // Install only the actual tarball and the locally available peer, without registry access.
    writeFileSync(join(consumer, "package.json"), "{}");
    execFileSync(process.execPath, [
        npm,
        "install",
        "--offline",
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        join(consumer, archive),
        resolve("node_modules/reflect-metadata")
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

export const assertCompiles = (source: string, run = false): void => {
    writeFileSync(file, source);
    const host = ts.createCompilerHost(options);
    const program = ts.createProgram([file], options, host);
    const diagnostics = ts.getPreEmitDiagnostics(program);
    if (diagnostics.length > 0) {
        assert.fail(ts.formatDiagnostics(diagnostics, host));
    }
    if (run) {
        assert.isFalse(program.emit().emitSkipped);
        execFileSync(process.execPath, ["example.mjs"], { cwd: consumer });
    }
};
