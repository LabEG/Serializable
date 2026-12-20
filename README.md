# ts-serializable

[![npm version](https://img.shields.io/npm/v/ts-serializable.svg)](https://www.npmjs.com/package/ts-serializable)
[![npm downloads](https://img.shields.io/npm/dm/ts-serializable.svg)](https://www.npmjs.com/package/ts-serializable)
[![License: MIT](https://img.shields.io/npm/l/ts-serializable.svg)](https://github.com/LabEG/Serializable/blob/master/LICENSE)
[![Test PR](https://github.com/LabEG/Serializable/workflows/Test%20Pull%20Request/badge.svg)](https://github.com/LabEG/Serializable/actions)
[![CodeQL](https://github.com/LabEG/Serializable/workflows/CodeQL%20Advanced/badge.svg)](https://github.com/LabEG/Serializable/security/code-scanning)

Powerful and flexible TypeScript/JavaScript library for serialization and deserialization with decorators

## Features

- 🎯 **Type-safe** - Convert JSON to strongly-typed class instances
- 🎨 **Decorator-based** - Clean and intuitive API using TypeScript decorators
- 🔄 **Bidirectional** - Serialize to JSON and deserialize from JSON
- 🐍 **Naming Strategies** - Support for snake_case, camelCase, PascalCase, kebab-case
- 📦 **Nested Objects** - Handle complex object hierarchies and arrays
- 🔒 **Flexible** - Works with or without class inheritance
- 📝 **FormData Support** - Built-in conversion to FormData for file uploads
- ⚡ **Lightweight** - Minimal dependencies and small bundle size

## Table of Contents

- [ts-serializable](#ts-serializable)
  - [Features](#features)
  - [Table of Contents](#table-of-contents)
  - [Installation](#installation)
    - [Decorator modes](#decorator-modes)
  - [Quick Start](#quick-start)
    - [Why Use ts-serializable?](#why-use-ts-serializable)
  - [Core Concepts](#core-concepts)
    - [Type Safety](#type-safety)
    - [Default Values](#default-values)
    - [Error Handling](#error-handling)
    - [Structured errors](#structured-errors)
  - [Decorators](#decorators)
    - [@jsonProperty](#jsonproperty)
    - [@jsonConverter](#jsonconverter)
    - [@jsonLazyType](#jsonlazytype)
    - [@jsonIgnore](#jsonignore)
    - [@jsonName](#jsonname)
    - [@jsonObject](#jsonobject)
  - [Advanced Usage](#advanced-usage)
  - [Standalone Functions](#standalone-functions)
  - [Naming Strategies](#naming-strategies)
  - [Configuration Settings](#configuration-settings)
    - [Output options](#output-options)
  - [View Models and DTOs](#view-models-and-dtos)
  - [FormData Conversion](#formdata-conversion)
    - [Standalone classToFormData](#standalone-classtoformdata)
    - [Basic Usage](#basic-usage)
    - [Complex Object Graphs](#complex-object-graphs)
    - [With Custom Prefix](#with-custom-prefix)
    - [Appending to Existing FormData](#appending-to-existing-formdata)
    - [Special Type Handling](#special-type-handling)
  - [Additional Features](#additional-features)
    - [Deep Copy](#deep-copy)
    - [Nested Objects](#nested-objects)
    - [Arrays of Objects](#arrays-of-objects)
  - [API Reference](#api-reference)
    - [Serializable Class Methods](#serializable-class-methods)
      - [Static Methods](#static-methods)
      - [Instance Methods](#instance-methods)
    - [Standalone Functions](#standalone-functions-1)
    - [Available Naming Strategies](#available-naming-strategies)
  - [Contributing](#contributing)
  - [License](#license)
  - [Acknowledgments](#acknowledgments)

## Installation

```bash
npm install ts-serializable
```

The decorators receive their types explicitly. No metadata polyfill is required. For an ESM application, set `"type": "module"` in `package.json` or use `.mts` files.

### Decorator modes

Use the same `@jsonProperty`, `@jsonName`, `@jsonIgnore` and `@jsonObject` imports in both modes. The following `tsconfig.json` uses standard decorators (TypeScript 5.0+):

```json
{
    "compilerOptions": {
        "target": "ES2022",
        "module": "NodeNext",
        "strict": true
    }
}
```

| Mode | `experimentalDecorators` | `emitDecoratorMetadata` |
| --- | --- | --- |
| Standard | Omitted or `false` | Omitted or `false` |
| Legacy | `true` | Omitted, `false` or `true` |

If another dependency such as TypeORM needs `reflect-metadata` and emitted type information, keep its import and both legacy flags enabled. `ts-serializable` does not use or change that metadata. TypeScript rejects `emitDecoratorMetadata: true` without `experimentalDecorators: true`.

**Mixed applications:** TypeScript selects one convention per compilation. Models from separately compiled modules can use either convention in the same application, including inheritance and nested arrays in both directions. Use one shared installation of `ts-serializable`.

Field decorators apply to initialized instance fields, not static or `#private` fields. Standard decorators register when an instance is constructed, without requiring `Symbol.metadata`. Create models with their constructor or `fromJSON`, not `Object.create(Model.prototype)`.

Metadata lives in private `WeakMap` registries. If you previously used `Reflect.defineMetadata` with internal `ts-serializable:*` keys, use the public decorators instead: `jsonName("login")(User.prototype, "name")` for a prototype or `jsonName("login")(user, "name")` for one instance.

## Quick Start

Here's a simple example to get you started:

```typescript
import { jsonProperty, Serializable } from "ts-serializable";

class User extends Serializable {
    @jsonProperty(String)
    public firstName: string = '';

    @jsonProperty(String)
    public lastName: string = '';

    @jsonProperty(Number)
    public age: number = 0;

    public getFullName(): string {
        return `${this.firstName} ${this.lastName}`;
    }
}

// Deserialize from JSON
const json = { firstName: "John", lastName: "Doe", age: 30 };
const user = User.fromJSON(json);

console.log(user.getFullName()); // "John Doe"
console.log(user instanceof User); // true

// Serialize back to JSON
const jsonOutput = user.toJSON();
console.log(JSON.stringify(jsonOutput)); // {"firstName":"John","lastName":"Doe","age":30}
```

### Why Use ts-serializable?

Use `fromJSON` for an object and `fromString` for JSON text. Given the `User` class above and a string named `jsonString`:

**Without ts-serializable:**

```typescript
const user: object = JSON.parse(jsonString);
console.log(user instanceof User); // false: the parsed object has no getFullName method
```

**With ts-serializable:**

```typescript
const user: User = User.fromString(jsonString);
user.getFullName(); // Returns a string
```

## Core Concepts

### Type Safety

The `@jsonProperty` decorator tells the library what types are acceptable for each property. If a JSON value doesn't match the expected type, the property will retain its default value.

```typescript
class Product extends Serializable {
    @jsonProperty(String)
    public name: string = '';

    @jsonProperty(Number)
    public price: number = 0;

    @jsonProperty(Date)
    public releaseDate: Date = new Date();
}
```

### Default Values

Always provide default values for properties decorated with `@jsonProperty`. This ensures type safety and provides fallback values when deserialization encounters issues.

### Error Handling

`fromJSON` returns the model. Set `errorHandling` on a call, on the root class with `@jsonObject`, or on `Serializable.defaultSettings` (in that order of precedence). The selected policy applies to the whole input, including nested classes and arrays. It also applies to the standalone `fromJSON` function and to decoded input in `fromString`.

| `ErrorHandling` | On invalid input |
| --- | --- |
| `Ignore` | Keep the previous field value and continue silently. |
| `Warning` (default) | Keep the previous value and call `onError` if configured, otherwise use `console.warn`. |
| `ThrowAggregate` | Process the remaining fields, then throw one native `AggregateError` containing `DeserializationError` instances, even for a single error. |

Only `Warning` calls `onError(error: DeserializationError)`. It replaces the former `onWrongType` method and works with plain classes too. A per-call handler takes precedence over `@jsonObject({ onError })`, then `Serializable.defaultSettings.onError`. Nested models inherit the containing model's handler unless they specify their own. `logLevel` filters console output only. If the callback throws, the exception propagates immediately.

```typescript
import { DeserializationError, Serializable, jsonProperty } from "ts-serializable";

class User extends Serializable {
    @jsonProperty(String)
    public name = "";
}

const warnings: DeserializationError[] = [];
const user = User.fromJSON({ name: 42 }, {
    onError: error => warnings.push(error)
});
console.log(user.name, warnings[0].path, warnings[0].actualType); // "", "name", "number"
```

### Structured errors

Paths use model property names and zero-based indices, for example `users[2].addresses[0].zipCode`. An invalid root is reported at `$`. In aggregate mode a typed array reports each invalid element. If no whole-array alternative matches a union such as `number[] | string[]`, the field is reported once. A successful alternative discards earlier mismatches.

```typescript
import { DeserializationError, ErrorHandling, Serializable, jsonProperty } from "ts-serializable";

class Order extends Serializable {
    @jsonProperty([Number]) prices: number[] = [];
    @jsonProperty(String) name = "";
}
const input = { prices: [10, "invalid"], name: false };
const order = Order.fromJSON(input, { errorHandling: ErrorHandling.Ignore });
console.log(order.prices, order.name); // [], ""
try {
    Order.fromJSON(input, { errorHandling: ErrorHandling.ThrowAggregate });
} catch (error) {
    if (!(error instanceof AggregateError)) throw error;
    for (const issue of error.errors) {
        if (issue instanceof DeserializationError) {
            console.log(issue.path, issue.expectedTypes, issue.actualType);
            // prices[1], ["Number"], string
            // name, ["String"], boolean
        }
    }
}
```

Updates are not transactional: valid fields on an existing instance are applied even if the operation ends with an `AggregateError`. The policy covers type mismatches, input converter failures and any unknown keys or cycles configured as errors. Malformed text passed to `fromString` still throws `SyntaxError`. Exceptions from constructors, getters or user overrides are not swallowed.

## Decorators

### @jsonProperty

Specifies the accepted types for a property during deserialization.

```typescript
@jsonProperty(...types: AcceptedTypes[])
```

**Examples:**

```typescript
// Single type
@jsonProperty(String)
public name: string = '';

// Multiple types (union)
@jsonProperty(Number, null)
public age: number | null = null;

// Arrays
@jsonProperty([String])
public tags: string[] = [];

// Nested objects
@jsonProperty(Address)
public address: Address = new Address();

// Optional properties
@jsonProperty(String, void 0)
public middleName?: string = void 0;
```

Types are tried in declaration order. The first match wins, including `null` or `undefined` if explicitly declared. For example `@jsonProperty(String, Date)` keeps even a valid ISO string as a string. Class matching is not structural validation: the first constructible model can accept an object even if the input lacks its fields. If no alternative matches, the property keeps its current value and the [error handling policy](#error-handling) applies.

- `@jsonProperty([Number], [String])` accepts an array of numbers or an array of strings. Use `@jsonProperty([Number, String])` to allow both types in the same array.
- `@jsonProperty(Date, String)` converts valid dates and keeps other strings unchanged. An invalid `Date` instance is not a valid match for `Date`.
- `@jsonProperty(Object)` copies a plain record and its nested data using `structuredClone`. Declare `null` or an array separately, for example `@jsonProperty(Object, [Object], null)`.
- Use a zero-argument constructor for models populated from JSON. For types such as `File`, pass an existing instance instead.

### @jsonConverter

A converter handles both directions for a whole field, including JSON and FormData output. It replaces the regular type strategies for that field. Use it alone or together with `@jsonName`. Validate the input in `deserialize` and throw to reject it. Exceptions from `serialize` propagate to the caller.

```typescript
import {
    Serializable, jsonConverter, type JsonConverter, bigIntConverter, mapConverter, setConverter, urlConverter
} from "ts-serializable";

const cents: JsonConverter<number, number> = {
    serialize: amount => Math.round(amount * 100),
    deserialize: value => {
        if (typeof value !== "number" || !Number.isSafeInteger(value)) throw new TypeError("expected integer cents");
        return value / 100;
    }
};
class Product extends Serializable {
    @jsonConverter(cents) price = 0;
    @jsonConverter(bigIntConverter) id = 0n;
    @jsonConverter(mapConverter) sizes = new Map<string, number>();
    @jsonConverter(setConverter) tags = new Set<string>();
    @jsonConverter(urlConverter) url = new URL("https://example.org/");
}
const product = Product.fromJSON({ price: 250, id: "9007199254740993", sizes: [["M", 5]], tags: ["sale"] });
console.log(product.price, product.toJSON().id); // 2.5, "9007199254740993"
```

`bigIntConverter` uses decimal strings and `urlConverter` uses absolute URLs. `mapConverter` expects an array of pairs, and `setConverter` expects an array. They check the container shape but do not validate or coerce element types. Use a custom converter when elements need their own validation.

### @jsonLazyType

Supply a factory to defer a class reference until the field is read. Return a constructor for a single child or `[Child]` for an array. Additional arguments are alternatives, for example `@jsonLazyType(() => Parent, null)`. With legacy metadata emission, use a union or interface annotation for a forward reference so TypeScript does not eagerly emit the class as `design:type`.

```typescript
import { ReferenceLoopHandling, Serializable, jsonLazyType } from "ts-serializable";

class Category extends Serializable {
    @jsonLazyType(() => [Category]) children: Category[] = [];
}
const category = Category.fromJSON({ children: [{}] });
category.children.push(category);
const tree = category.toJSON({ referenceLoopHandling: ReferenceLoopHandling.Ignore });
console.log(tree); // { children: [{ children: [] }] }
```

### @jsonIgnore

Excludes a property from serialization.

```typescript
@jsonIgnore()
```

**Example:**

```typescript
class User extends Serializable {
    @jsonProperty(String)
    public username: string = '';

    @jsonIgnore()
    public password: string = ''; // Won't be included in toJSON()
}
```

### @jsonName

Specifies a custom JSON property name.

```typescript
@jsonName(name: string)
```

**Example:**

```typescript
class User extends Serializable {
    @jsonName("user_id")
    @jsonProperty(Number)
    public userId: number = 0; // Maps to "user_id" in JSON
}
```

### @jsonObject

Configures serialization settings at the class level.

```typescript
@jsonObject(settings?: Partial<SerializationSettings>)
```

**Example:**

```typescript
@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
class User extends Serializable {
    @jsonProperty(String)
    public firstName: string = ''; // Automatically maps to "first_name"
}
```

## Advanced Usage

Use the static methods to create a model or the instance methods to update an existing one.

```typescript
import { jsonProperty, Serializable } from "ts-serializable";

class Address extends Serializable {
    @jsonProperty(String)
    public city = '';
}

export class User extends Serializable {

    // @jsonProperty parameters are accepted types for JSON
    // properties. If a property in JSON is not found or
    // has an invalid type, it will return the default value.
    @jsonProperty(Number, null)
    public id: number | null = null; // default value is necessary

    @jsonProperty(String)
    public firstName: string = ''; // default value is necessary

    @jsonProperty(String)
    public familyName: string = ''; // default value is necessary

    @jsonProperty(String, void 0)
    public lastName?: string = void 0; // default value is necessary

    @jsonProperty(Date)
    public birthdate: Date = new Date(); // default value is necessary

    @jsonProperty([String])
    public tags: string[] = []; // default value is necessary

    @jsonProperty(Address, null)
    public address: Address | null = null;

    public getFullName(): string {
        return [
            this.firstName,
            this.familyName,
            this.lastName
        ].join(' ');
    }

    public getAge(): number {
        return new Date().getFullYear() - this.birthdate.getFullYear();
    }
}

const data = { firstName: "John", familyName: "Doe", birthdate: "1990-01-01" };
const user = User.fromJSON(data);
user.fromJSON({ address: { city: "London" } }); // Existing fields are preserved
const copy = User.fromString(JSON.stringify(user));
console.log(copy.getAge(), copy.address?.city);
```

### Partial updates

`User.fromJSON(data)` starts with fresh defaults. `user.fromJSON(patch)` mutates and returns the same instance. Only initialized, enumerable own fields with `@jsonProperty`, `@jsonConverter` or `@jsonLazyType` are populated. Unknown keys and absent fields are ignored by default. If both the mapped JSON name and the original property name are present, the mapped name wins. An explicit `undefined` or `null` is a supplied value, not an absent field.

Updates replace supplied arrays and nested models rather than merging their elements or fields. A new nested model starts with its own defaults. The operation is not transactional: if a custom handler throws, previously assigned properties are not rolled back. `@jsonIgnore` controls output, not whether a decorated input field can be updated.

## Standalone Functions

The standalone functions `fromJSON`, `toJSON` and `classToFormData` work with objects that do not extend `Serializable`.

fromJSON Function:

The `fromJSON` function deserializes JSON data into a class instance. It can accept either an existing object instance or a class constructor.

**Usage with instance:**

```typescript
import { fromJSON, jsonProperty } from "ts-serializable";

class Product {
    @jsonProperty(String)
    public name: string = '';

    @jsonProperty(Number)
    public price: number = 0;

    @jsonProperty(Date)
    public releaseDate: Date = new Date();
}

const json = {
    name: "Laptop",
    price: 999.99,
    releaseDate: "2024-01-15T10:00:00.000Z"
};

// Pass an existing instance
const product = new Product();
fromJSON(product, json);

console.log(product.name); // "Laptop"
console.log(product.price); // 999.99
console.log(product.releaseDate instanceof Date); // true
```

**Usage with class constructor:**

```typescript
// Pass a class constructor - the function will create an instance automatically
const product = fromJSON(Product, json);

console.log(product instanceof Product); // true
console.log(product.name); // "Laptop"
console.log(product.price); // 999.99
```

Benefits:

- Works with plain classes (no need to extend `Serializable`)
- Accepts both instance and constructor for flexibility
- Respects all decorators (`@jsonProperty`, `@jsonName`, `@jsonIgnore`)
- Supports naming strategies
- Handles nested objects and arrays
- Type-safe deserialization
- Perfect for generic programming patterns

toJSON Function:

The `toJSON` function serializes an object to a plain JavaScript object, respecting decorators and naming strategies.

```typescript
import { toJSON, jsonProperty, jsonIgnore, jsonName } from "ts-serializable";

class User {
    @jsonProperty(String)
    public firstName: string = 'John';

    @jsonProperty(String)
    @jsonName("family_name")
    public lastName: string = 'Doe';

    @jsonIgnore()
    public password: string = 'secret123';

    @jsonProperty(Number)
    public age: number = 30;
}

const user = new User();
const json = toJSON(user);

console.log(json);
// Output: {
//   firstName: "John",
//   family_name: "Doe",
//   age: 30
// }
// Note: password is excluded due to @jsonIgnore
```

Benefits:

- Works with both `Serializable` instances and plain objects
- Respects `@jsonIgnore` decorator
- Applies `@jsonName` transformations
- Supports naming strategies
- Returns plain object ready for `JSON.stringify()`

Using Functions Together:

You can use both functions together for complete serialization/deserialization workflows:

```typescript
import { fromJSON, toJSON, jsonProperty, jsonObject } from "ts-serializable";
import { SnakeCaseNamingStrategy } from "ts-serializable";

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
class ApiRequest {
    @jsonProperty(String)
    public requestId: string = '';

    @jsonProperty(String)
    public userName: string = '';

    @jsonProperty([String])
    public userTags: string[] = [];
}

// Deserialize from API response using constructor
const apiData = {
    request_id: "REQ-12345",
    user_name: "john_doe",
    user_tags: ["premium", "verified"]
};

// Using class constructor - creates new instance automatically
const request = fromJSON(ApiRequest, apiData);

console.log(request instanceof ApiRequest); // true
console.log(request.requestId); // "REQ-12345"
console.log(request.userName); // "john_doe"

// Serialize for sending to API
const jsonToSend = toJSON(request);
console.log(jsonToSend);
// Output: {
//   request_id: "REQ-12345",
//   user_name: "john_doe",
//   user_tags: ["premium", "verified"]
// }
```

**Alternative approach using instance:**

```typescript
// Using instance
const request = new ApiRequest();
fromJSON(request, apiData);

console.log(request.requestId); // "REQ-12345"
console.log(request.userName); // "john_doe"

// Serialize for sending to API
const jsonToSend = toJSON(request);
console.log(jsonToSend);
// Output: {
//   request_id: "REQ-12345",
//   user_name: "john_doe",
//   user_tags: ["premium", "verified"]
// }
```

## Naming Strategies

The library supports automatic conversion between different naming conventions, making it easy to work with APIs that use different naming styles. Supported strategies include:

- **SnakeCaseNamingStrategy** - `user_name`
- **CamelCaseNamingStrategy** - `userName`
- **PascalCaseNamingStrategy** - `UserName`
- **KebabCaseNamingStrategy** - `user-name`

You can also use the `@jsonName` decorator for custom property names.

```typescript
const json = {
    first_name: "Jack",
    last_name: "Sparrow",
    date_of_birth: "1690-05-05T21:29:43.000Z",
    "very::strange::json:name": "I love jewelry"
};

@jsonObject({ namingStrategy: new SnakeCaseNamingStrategy() })
class User extends Serializable {

    @jsonProperty(String, null)
    public firstName: string | null = null;

    @jsonProperty(String, null)
    public lastName: string | null = null;

    @jsonProperty(Date, null)
    public dateOfBirth: Date | null = null;

    @jsonName("very::strange::json:name")
    @jsonProperty(String, null)
    public veryStrangePropertyName: string | null = null;

}

const user = new User().fromJSON(json);

user.firstName === json.first_name; // true
user.lastName === json.last_name; // true
user.dateOfBirth?.toISOString() === json.date_of_birth; // true
user.veryStrangePropertyName === json["very::strange::json:name"]; // true
```

## Configuration Settings

You can customize serialization behavior at three levels:

```typescript
import { Serializable, SnakeCaseNamingStrategy, jsonObject, jsonProperty } from "ts-serializable";

Serializable.defaultSettings.namingStrategy = new SnakeCaseNamingStrategy();

@jsonObject({ namingStrategy: null })
class User extends Serializable {
    @jsonProperty(String)
    public firstName = "";
}

const user = User.fromJSON({ firstName: "John" });
user.fromJSON({ first_name: "Jane" }, { namingStrategy: new SnakeCaseNamingStrategy() });
```

An explicit `@jsonName` takes precedence over the operation's naming strategy, followed by class settings and global defaults. Omitting `namingStrategy` inherits the next setting. Passing `null` disables name conversion.

Operation settings apply to nested models too. Each model resolves its own `@jsonObject` settings before falling back to `Serializable.defaultSettings`.

| Setting | Default | Behavior |
| --- | --- | --- |
| `namingStrategy` | `null` | Use the original name unless explicitly renamed. |
| `errorHandling` | `Warning` | Choose `ErrorHandling.Ignore`, `ErrorHandling.Warning` or `ErrorHandling.ThrowAggregate` for the whole deserialization call. |
| `onError` | `undefined` | Receive each `DeserializationError` instead of the default console warning in `Warning` mode. |
| `missingMemberHandling` | `Ignore` | `Error` reports unknown keys according to `errorHandling`. Missing fields are still allowed. |
| `nullValueHandling` | `Include` | `Ignore` skips null fields on input and JSON output. FormData always skips null and undefined. |
| `defaultValueHandling` | `Include` | `Ignore` omits unchanged defaults on output; `Populate` resets absent decorated fields on input. `IgnoreAndPopulate` does both. |
| `referenceLoopHandling` | `Serialize` | `Error` reports cycles via `errorHandling` on input and throws on output. `Ignore` omits the edge, `Serialize` emits a reference marker. Shared siblings are not loops. |
| `dateFormatHandling` | `IsoDateFormat` | Default `toJSON()` retains dates and `JSON.stringify` emits ISO strings. `MicrosoftDateFormat` writes and reads `/Date(milliseconds)/`, including negative times. |
| `logLevel` | `Warning` | `Error`, `Critical` and `None` suppress `console.warn`, not custom hooks or aggregate errors. |
| `arrayFormat` | `Auto` | FormData uses repeated scalar keys and indices for objects and nested arrays. `Repeat`, `Indices` and `Brackets` explicitly select `tags`, `tags[0]` and `tags[]`. |

Default comparison and population are opt-in. They construct a fresh zero-argument model for initial values, compare dates by timestamp and other values with `Object.is`. Use side-effect-free constructors. Plain object literals and required-argument constructors have no implicit defaults.

For `Serialize`, a back edge to the root becomes `{ "$ref": "$" }` in JSON or a `field.$ref` entry in FormData. Markers describe output paths, not a reference protocol: input strings or `$ref` keys are not resolved automatically. Actual cyclic object input on typed model fields reuses the active compatible model, or skips/rejects the edge with `Ignore`/`Error`.

### Output options

```typescript
import {
    ArrayFormat, DateFormatHandling, DefaultValueHandling, LogLevels, MissingMemberHandling,
    NullValueHandling, Serializable, jsonProperty, type SerializationSettings
} from "ts-serializable";

class Report extends Serializable {
    @jsonProperty(Date) created = new Date(0);
    @jsonProperty([String]) tags: string[] = [];
    @jsonProperty(String, null) note: string | null = null;
}
const settings: Partial<SerializationSettings> = {
    arrayFormat: ArrayFormat.Brackets,
    dateFormatHandling: DateFormatHandling.MicrosoftDateFormat,
    defaultValueHandling: DefaultValueHandling.IgnoreAndPopulate,
    nullValueHandling: NullValueHandling.Ignore,
    missingMemberHandling: MissingMemberHandling.Error,
    logLevel: LogLevels.None
};
const report = Report.fromJSON({ created: "/Date(42)/", tags: ["paid"] }, settings);
console.log(report.toJSON(settings)); // { created: "/Date(42)/", tags: ["paid"] }
console.log(report.toFormData(undefined, undefined, settings).getAll("tags[]")); // ["paid"]
```

## View Models and DTOs

If you need to create view-models from DTO or entity models, you can add view-specific properties and mark them with `@jsonIgnore()` to exclude them from serialization.

```typescript
import { jsonProperty, jsonIgnore, Serializable } from "ts-serializable";

export class User extends Serializable {

    @jsonProperty(String)
    public firstName: string = ''; // default value is necessary

    @jsonProperty(String)
    public familyName: string = ''; // default value is necessary

    @jsonIgnore()
    public isExpanded: boolean  = false;

}

const user = new User();
user.isExpanded = true;
JSON.stringify(user);
// Result: {"firstName":"","familyName":""}
```

## FormData Conversion

When working with file uploads, converting files to JSON (base64) can freeze the UI for large files. The library provides built-in FormData conversion as a more efficient alternative.

### Standalone classToFormData

For plain objects or classes without `Serializable`, use `classToFormData`:

```typescript
import { classToFormData } from "ts-serializable";

const form = classToFormData({ name: "Ada", address: { city: "London" } }, "user");
console.log(form.get("user.address.city")); // London
```

### Basic Usage

For a `Serializable` model, use its `toFormData()` method:

```typescript
import { Serializable, jsonProperty } from "ts-serializable";

class UserProfile extends Serializable {
    @jsonProperty(String)
    public name: string = '';

    @jsonProperty(Number)
    public age: number = 0;

    @jsonProperty(File, null)
    public avatar: File | null = null;
}

const profile = new UserProfile();
profile.name = "John Doe";
profile.age = 30;
const fileInput = document.querySelector<HTMLInputElement>('input[type="file"]');
profile.avatar = fileInput?.files?.[0] ?? null;

// Convert to FormData
const formData = profile.toFormData();

// Send via fetch
await fetch("/api/profile", {
    method: "POST",
    body: formData
});
```

**Resulting FormData entries:**

```text
name: "John Doe"
age: "30"
avatar: [File object]
```

### Complex Object Graphs

The library handles nested objects and arrays intelligently, using dot notation for nested properties and indices for arrays:

```typescript
import { Serializable, jsonProperty, jsonIgnore } from "ts-serializable";

class Address extends Serializable {
    @jsonProperty(String)
    public street: string = '';

    @jsonProperty(String)
    public city: string = '';

    @jsonProperty(String)
    public country: string = '';
}

class Document extends Serializable {
    @jsonProperty(String)
    public title: string = '';

    @jsonProperty(File, null)
    public file: File | null = null;
}

class Employee extends Serializable {
    @jsonProperty(String)
    public firstName: string = '';

    @jsonProperty(String)
    public lastName: string = '';

    @jsonProperty(Number)
    public salary: number = 0;

    @jsonProperty(Address)
    public homeAddress: Address = new Address();

    @jsonProperty([Document])
    public documents: Document[] = [];

    @jsonProperty(File, null)
    public photo: File | null = null;

    @jsonIgnore()
    public password: string = ''; // Will be excluded
}

// Create instance with nested data
const employee = new Employee();
employee.firstName = "John";
employee.lastName = "Doe";
employee.salary = 75000;

employee.homeAddress.street = "123 Main St";
employee.homeAddress.city = "New York";
employee.homeAddress.country = "USA";

const doc1 = new Document();
doc1.title = "Resume";
doc1.file = resumeFile; // File object

const doc2 = new Document();
doc2.title = "ID Card";
doc2.file = idCardFile; // File object

employee.documents = [doc1, doc2];
employee.photo = photoFile; // File object
employee.password = "secret123"; // Will be ignored

// Convert to FormData
const formData = employee.toFormData();

// Inspect the FormData
for (const [key, value] of formData.entries()) {
    console.log(key, value);
}
```

**Resulting FormData structure:**

```text
firstName: "John"
lastName: "Doe"
salary: "75000"
homeAddress.street: "123 Main St"
homeAddress.city: "New York"
homeAddress.country: "USA"
documents[0].title: "Resume"
documents[0].file: [File object - resume.pdf]
documents[1].title: "ID Card"
documents[1].file: [File object - id-card.jpg]
photo: [File object - photo.jpg]
```

**Note:** The `password` property is excluded because of `@jsonIgnore()`.

### With Custom Prefix

You can add a prefix to all form field names:

```typescript
const formData = employee.toFormData("employee");

// Results in:
// employee.firstName: "John"
// employee.lastName: "Doe"
// employee.homeAddress.street: "123 Main St"
// etc.
```

### Appending to Existing FormData

You can append to an existing FormData instance:

```typescript
const existingFormData = new FormData();
existingFormData.append("companyId", "12345");
existingFormData.append("department", "Engineering");

// Append employee data
employee.toFormData("employee", existingFormData);

// existingFormData now contains:
// companyId: "12345"
// department: "Engineering"
// employee.firstName: "John"
// employee.lastName: "Doe"
// ... etc.
```

### Special Type Handling

The FormData conversion handles different types intelligently:

| Type | Conversion |
|------|------------|
| `string`, `number`, `boolean` | Converted to string |
| `File` | Added as-is (native File object) |
| `Date` | Valid dates become ISO strings; invalid dates are skipped |
| `null` | Skipped (not added to FormData) |
| `undefined` | Skipped (not added to FormData) |
| Flat array of scalar values, dates or files | One entry per item under the same key, e.g. `tags` |
| Array of objects or nested arrays | Indexed paths, e.g. `items[0].id` or `rows[0][1]` |
| `Object` | Properties added with dot notation |

**Note:** All decorators (`@jsonIgnore`, `@jsonName`, naming strategies) are respected during FormData conversion.

`toJSON()` returns a JavaScript object, not a string or a deep clone. It applies name and ignore decorators to nested plain models, keeping unchanged branches and objects with their own `toJSON` hooks by reference. `JSON.stringify` invokes those hooks, turns valid dates into ISO strings, preserves `null`, omits `undefined` object fields and turns `undefined` array elements into `null`. JSON does not transmit file contents. `toFormData()` instead flattens paths, skips missing values and appends files as binary parts. It walks the fields directly rather than invoking a custom `toJSON()`.

## Additional Features

### Deep Copy

Use a new instance to copy the data described by the decorators. For the `User` in Quick Start:

```typescript
const originalUser = User.fromJSON({ firstName: "John", age: 30 });
const copiedUser = User.fromJSON(originalUser);
copiedUser.firstName = "Jane";
console.log(originalUser.firstName); // John
```

Declared arrays, valid dates and nested zero-argument models are rebuilt. A plain record declared as `Object` is copied via `structuredClone`; non-cloneable data causes a mismatch. Instance-only values such as `File` may keep their identity. Undecorated fields retain the new model's initial values. Do not rely on preserving shared references across fields or on cyclic model graphs. `toJSON()` alone does not provide these copy semantics.

### Nested Objects

Handle complex object hierarchies with ease:

```typescript
class Address extends Serializable {
    @jsonProperty(String)
    public street: string = '';

    @jsonProperty(String)
    public city: string = '';
}

class User extends Serializable {
    @jsonProperty(String)
    public name: string = '';

    @jsonProperty(Address)
    public address: Address = new Address();
}

const json = {
    name: "John",
    address: {
        street: "123 Main St",
        city: "New York"
    }
};

const user = User.fromJSON(json);
console.log(user.address instanceof Address); // true
```

### Arrays of Objects

```typescript
class Team extends Serializable {
    @jsonProperty(String)
    public name: string = '';

    @jsonProperty([User])
    public members: User[] = [];
}

const json = {
    name: "Dev Team",
    members: [
        { firstName: "John", lastName: "Doe", age: 30 },
        { firstName: "Jane", lastName: "Smith", age: 28 }
    ]
};

const team = Team.fromJSON(json);
console.log(team.members[0] instanceof User); // true
```

## API Reference

### Serializable Class Methods

#### Static Methods

- **`fromJSON<T>(json: object, settings?: Partial<SerializationSettings>): T`**

  Creates a new instance and deserializes JSON data into it.

- **`fromString<T>(str: string, settings?: Partial<SerializationSettings>): T`**

  Parses a JSON string and deserializes it into a new instance.

#### Instance Methods

- **`fromJSON(json: object, settings?: Partial<SerializationSettings>): this`**

  Populates the current instance with data from JSON.

- **`fromString(str: string, settings?: Partial<SerializationSettings>): this`**

  Parses a JSON string and populates the current instance.

- **`toJSON(settings?: Partial<SerializationSettings>): Record<string, unknown>`**

  Serializes the instance to a plain JavaScript object.

- **`toString(): string`**

  Serializes the instance to a JSON string.

- **`toFormData(formPrefix?: string, formData?: FormData, settings?: Partial<SerializationSettings>): FormData`**

  Converts the instance to FormData for multipart requests.

### Standalone Functions

- **`fromJSON<T>(obj: T | (new () => T), json: object, settings?: Partial<SerializationSettings>): T`**

  Deserializes JSON into an object instance. Accepts either:
  - An existing object instance to populate
  - A class constructor to create a new instance

  **Examples:**

  ```typescript
  // With instance
  const product = new Product();
  fromJSON(product, jsonData);

  // With constructor
   const anotherProduct = fromJSON(Product, jsonData);
  ```

- **`toJSON(obj: object, settings?: Partial<SerializationSettings>): Record<string, unknown>`**

  Serializes an object to a plain JavaScript object.

- **`classToFormData(obj: object, formPrefix?: string, formData?: FormData, settings?: Partial<SerializationSettings>): FormData`**

  Converts an object to `FormData`. If you supply an existing form, the function appends fields to it and returns the same instance.

### Available Naming Strategies

- `SnakeCaseNamingStrategy` - Converts to snake_case
- `CamelCaseNamingStrategy` - Converts to camelCase
- `PascalCaseNamingStrategy` - Converts to PascalCase
- `KebabCaseNamingStrategy` - Converts to kebab-case

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

Special thanks to all contributors and users of this library.
