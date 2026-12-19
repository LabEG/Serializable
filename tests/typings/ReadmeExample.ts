import { assert } from "chai";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import ts from "typescript";

const readme = readFileSync(new URL("../../README.md", import.meta.url), "utf8");

export const example = (heading: string): string => {
    const [, rest = ""] = readme.split(heading);
    const [section] = rest.split(/^#+ /mu);
    const code = (/^```typescript\r?\n(?<code>.*?)^```/msu).exec(section)?.groups?.code;
    if (code === void 0 || code.trim() === "") {
        throw new Error(`Missing TypeScript example after ${heading}`);
    }
    return code;
};

// Compile an isolated browser consumer, not the source tree or the Node test environment.
export const assertCompiles = (source: string): void => {
    const packageName = "ts-serializable";
    const options = {
        strict: true,
        experimentalDecorators: true,
        noEmit: true,
        module: ts.ModuleKind.NodeNext,
        target: ts.ScriptTarget.ES2024,
        types: [],
        paths: { [packageName]: [resolve("dist/index.d.ts")] }
    } satisfies ts.CompilerOptions;
    const host = ts.createCompilerHost(options);
    const getSourceFile = host.getSourceFile.bind(host);
    const file = "consumer.mts";
    host.getSourceFile = (name, ...args): ts.SourceFile | undefined => (
        name === file ? ts.createSourceFile(file, source, options.target) : getSourceFile(name, ...args)
    );

    const program = ts.createProgram([file], options, host);
    const diagnostics = ts.getPreEmitDiagnostics(program);
    if (diagnostics.length > 0) {
        assert.fail(ts.formatDiagnostics(diagnostics, host));
    }
};
