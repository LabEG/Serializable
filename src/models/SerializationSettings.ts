import { ArrayFormat } from "../enums/ArrayFormat.js";
import { DateFormatHandling } from "../enums/DateFormatHandling.js";
import { DefaultValueHandling } from "../enums/DefaultValueHandling.js";
import type { DeserializationError } from "./DeserializationError.js";
import { ErrorHandling } from "../enums/ErrorHandling.js";
import type { INamingStrategy } from "../naming-strategies/INamingStrategy.js";
import { LogLevels } from "../enums/LogLevels.js";
import { MissingMemberHandling } from "../enums/MissingMemberHandling.js";
import { NullValueHandling } from "../enums/NullValueHandling.js";
import { ReferenceLoopHandling } from "../enums/ReferenceLoopHandling.js";

// From newtonsoft https://www.newtonsoft.com/json/help/html/SerializationSettings.htm

/**
 * Options shared by `Serializable` and the standalone functions. Defined per-call options
 * override the nearest `@jsonObject` settings, then `Serializable.defaultSettings` supplies
 * the remaining defaults. An `undefined` option does not override a lower layer.
 *
 * Nested models resolve their own class settings with the same per-call overrides.
 * The root selects `errorHandling` for the whole read, and `onError` can pass to children.
 */
export class SerializationSettings {

    /** Date output format and accepted input syntax. Defaults to `IsoDateFormat`; Microsoft mode also reads `/Date(ms)/`. */
    public dateFormatHandling: DateFormatHandling = DateFormatHandling.IsoDateFormat;

    /** Whether to report unknown input keys. Defaults to `Ignore`; absent model fields are not errors. */
    public missingMemberHandling: MissingMemberHandling = MissingMemberHandling.Ignore;

    /** Defaults to `Serialize`: write `$ref` markers on output and reuse compatible ancestors when copying models. */
    public referenceLoopHandling: ReferenceLoopHandling = ReferenceLoopHandling.Serialize;

    /** Defaults to `Include`. Set `Ignore` to skip null fields before conversion on both input and output. */
    public nullValueHandling: NullValueHandling = NullValueHandling.Include;

    /** Defaults to `Include`. Omitting defaults or restoring absent fields may run the model constructor again. */
    public defaultValueHandling: DefaultValueHandling = DefaultValueHandling.Include;

    /**
     * Maps model names to JSON and FormData keys unless `@jsonName` supplies a literal key.
     * Omit to inherit a strategy; explicit `null` (the built-in default) disables name conversion.
     */
    public namingStrategy: INamingStrategy | null = null;

    /** Console threshold, `Warning` by default. Higher levels silence `console.warn` but do not suppress `onError`. */
    public logLevel: LogLevels = LogLevels.Warning;

    /** Root input error policy. Defaults to `Warning`; `ThrowAggregate` reports errors after applying valid updates. */
    public errorHandling: ErrorHandling = ErrorHandling.Warning;

    /**
     * Replaces `console.warn` in `Warning` mode only. A per-call handler wins over the model's
     * handler, then the containing model's handler, then the global default (unset initially).
     */
    public onError?: (error: DeserializationError) => void;

    /** FormData array keys. Defaults to `Auto`: repeat scalar keys and index objects and nested arrays. */
    public arrayFormat: ArrayFormat = ArrayFormat.Auto;

}
