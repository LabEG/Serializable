import labegStyle from "@labeg/code-style";

/** @type {import("eslint").Linter.Config} */
export default [
    ...labegStyle,
    {
        rules: {
            // Drop usage reflect-metadata, use self store for metadata
            "@typescript-eslint/no-unsafe-type-assertion": "off"
        }
    },
    {
        files: ["tests/**/*.spec.ts", "tests/**/*.regression.ts", "tests/**/*.types.ts"],
        rules: {
            "@typescript-eslint/no-floating-promises": [
                "error",
                {
                    allowForKnownSafeCalls: [
                        { from: "package", name: "describe", package: "node:test" },
                        { from: "package", name: "it", package: "node:test" },
                        { from: "package", name: "skip", package: "node:test" }
                    ]
                }
            ]
        }
    }
];
