import "reflect-metadata";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname } from "node:path";
import { registerHooks } from "node:module";
import ts from "typescript";

/*
 * Registers module hooks for running TypeScript files in Node.js.
 * Files with the `.ts` extension are compiled by the TypeScript compiler with the options of tsconfig.json,
 * imports of `.js` files are resolved to `.ts` files with the same name.
 */

const findTsconfig = () => {
    const tsconfigPath = ts.findConfigFile(process.cwd(), ts.sys.fileExists, "tsconfig.json");

    if (!tsconfigPath) {
        throw new Error("tsconfig.json is not found");
    }

    return tsconfigPath;
};

const loadCompilerOptions = (tsconfigPath) => {
    const { config, error } = ts.readConfigFile(tsconfigPath, ts.sys.readFile);

    if (error) {
        throw new Error(ts.flattenDiagnosticMessageText(error.messageText, "\n"));
    }

    const { options } = ts.parseJsonConfigFileContent(config, ts.sys, dirname(tsconfigPath));
    const compilerOptions = { ...options, module: ts.ModuleKind.ESNext, inlineSourceMap: true };

    /*
     * `transpileModule` can not detect the ESM format of a file from package.json, so the format is set explicitly.
     * Module resolution is not used for compilation of a single file.
     */
    delete compilerOptions.moduleResolution;

    return compilerOptions;
};

const toTypescriptUrl = (specifier, parentURL) => {
    if (!parentURL || !specifier.startsWith(".") || !specifier.endsWith(".js")) {
        return null;
    }

    const url = new URL(specifier, parentURL);
    const path = fileURLToPath(url);

    if (ts.sys.fileExists(path)) {
        return null;
    }

    const tsPath = `${path.slice(0, -3)}.ts`;

    return ts.sys.fileExists(tsPath) ? pathToFileURL(tsPath).href : null;
};

const tsconfigPath = findTsconfig();
const compilerOptions = loadCompilerOptions(tsconfigPath);

const compile = (fileName) => {
    const { diagnostics, outputText } = ts.transpileModule(ts.sys.readFile(fileName), {
        compilerOptions,
        fileName,
        reportDiagnostics: true
    });
    const errors = (diagnostics ?? []).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));

    if (errors.length > 0) {
        throw new Error(`${fileName}\n${errors.join("\n")}`);
    }

    return outputText;
};

const isProjectTypescriptFile = (url) => url.startsWith("file:") && url.endsWith(".ts") && !url.includes("/node_modules/");

registerHooks({
    resolve (specifier, context, nextResolve) {
        return nextResolve(toTypescriptUrl(specifier, context.parentURL) ?? specifier, context);
    },
    load (url, context, nextLoad) {
        if (!isProjectTypescriptFile(url)) {
            return nextLoad(url, context);
        }

        return { format: "module", source: compile(fileURLToPath(url)), shortCircuit: true };
    }
});
