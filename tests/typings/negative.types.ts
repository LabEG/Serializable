import { compileConsumer } from "./ReadmeExample.js";
import { it } from "node:test";

/** An unused @ts-expect-error makes the test fail if an invalid call becomes legal. */
const consumer = `
    import {
        Serializable, type SerializationSettings, type JsonConverter, type AcceptedTypes,
        bigIntConverter, jsonConverter, jsonLazyType, jsonName, jsonProperty, toJSON
    } from "ts-serializable";

    class Model extends Serializable {
        @jsonProperty(String) name = "Ada";
        @jsonProperty([Number, String]) values: (number | string)[] = [];
        @jsonProperty(Date, null) date: Date | null = null;
        @jsonConverter(bigIntConverter) id = 0n;
        @jsonLazyType(() => [Model]) children: Model[] = [];

        // @ts-expect-error Number never produces a string
        @jsonProperty(Number) wrongName = "";
        // @ts-expect-error incompatible array elements
        @jsonProperty([String]) wrongItems: number[] = [];
        // @ts-expect-error the converter produces bigint, not string
        @jsonConverter(bigIntConverter) wrongId = "";
        // @ts-expect-error a lazy declaration must also match its field
        @jsonLazyType(() => Number) wrongLazy = "";
        // @ts-expect-error only constructors and explicit nullish tokens are allowed
        @jsonProperty(123) invalid = 0;
        // @ts-expect-error aliases are strings
        @jsonName(1) badAlias = "";
    }

    const model = new Model();
    declare const settings: Partial<SerializationSettings> | undefined;
    const result: Record<string, unknown> = toJSON(model, settings);
    toJSON(model, undefined);
    const list: Record<string, unknown>[] = [model].map(toJSON);
    const register = (types: AcceptedTypes[]) => jsonProperty(...types)(model, "name");

    // @ts-expect-error an object, not raw JSON text, is required
    Model.fromJSON("{}");
    // @ts-expect-error fromString accepts text only
    model.fromString({});
    // @ts-expect-error invalid error policy
    Model.fromJSON({}, { errorHandling: "throw" });
    // @ts-expect-error the callback receives DeserializationError
    Model.fromJSON({}, { onError: (message: string) => {} });
    // @ts-expect-error strategies must implement INamingStrategy
    Serializable.defaultSettings.namingStrategy = "snake_case";
    // @ts-expect-error the wire representation must be a string
    const invalid: JsonConverter<number, string> = { serialize: n => n, deserialize: Number };
    // @ts-expect-error a numeric settings argument is only supplied internally by Array.map
    toJSON(model, 1);
    // @ts-expect-error the destination must be FormData
    model.toFormData("prefix", {});
`;

for (const [mode, flags] of [
    ["standard", {}],
    ["legacy", { experimentalDecorators: true }],
    ["emitted", { experimentalDecorators: true, emitDecoratorMetadata: true }]
] as const) {
    it(`rejects invalid public API calls and incompatible ${mode} fields`, () => {
        compileConsumer(`negative-${mode}`, consumer, { ...flags, noEmit: true });
    });
}
