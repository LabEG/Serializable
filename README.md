# ts-serializable

[![npm version](https://img.shields.io/npm/v/ts-serializable.svg)](https://www.npmjs.com/package/ts-serializable)
[![npm downloads](https://img.shields.io/npm/dm/ts-serializable.svg)](https://www.npmjs.com/package/ts-serializable)
[![License: MIT](https://img.shields.io/npm/l/ts-serializable.svg)](https://github.com/LabEG/Serializable/blob/master/LICENSE)
[![Test PR](https://github.com/LabEG/Serializable/workflows/Test%20Pull%20Request/badge.svg)](https://github.com/LabEG/Serializable/actions)
[![CodeQL](https://github.com/LabEG/Serializable/workflows/CodeQL%20Advanced/badge.svg)](https://github.com/LabEG/Serializable/security/code-scanning)

Map JSON to TypeScript class instances and serialize models to JSON or multipart FormData.

## Features

- **Runtime checks** - Match input against the types you declare with decorators
- 🎨 **Decorator-based** - Clean and intuitive API using TypeScript decorators
- 🔄 **Bidirectional** - Serialize to JSON and deserialize from JSON
- 🐍 **Naming Strategies** - Support for snake_case, camelCase, PascalCase, kebab-case
- 📦 **Nested Objects** - Handle complex object hierarchies and arrays
- 🔒 **Flexible** - Works with or without class inheritance
- 📝 **FormData Support** - Built-in conversion to FormData for file uploads
- **No runtime dependencies** - No metadata polyfill required

## Table of Contents

- [ts-serializable](#ts-serializable)
  - [Features](#features)
  - [Table of Contents](#table-of-contents)
  - [Installation](#installation)
    - [Runtime requirements](#runtime-requirements)
    - [Decorator modes](#decorator-modes)
  - [Quick Start](#quick-start)
    - [Why Use ts-serializable?](#why-use-ts-serializable)
  - [Core Concepts](#core-concepts)
    - [Type Safety](#type-safety)
    - [Default Values](#default-values)
    - [Error Handling](#error-handling)
    - [Structured errors](#structured-errors)
  - [Decorators](#decorators)
    - [Supported types](#supported-types)
    - [@jsonProperty](#jsonproperty)
      - [Choosing between classes](#choosing-between-classes)
    - [@jsonConverter](#jsonconverter)
    - [@jsonLazyType](#jsonlazytype)
    - [@jsonIgnore](#jsonignore)
    - [@jsonName](#jsonname)
    - [@jsonObject](#jsonobject)
  - [Advanced Usage](#advanced-usage)
    - [Partial updates](#partial-updates)
  - [Standalone Functions](#standalone-functions)
  - [Naming Strategies](#naming-strategies)
    - [Custom naming strategy](#custom-naming-strategy)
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
    - [Public types](#public-types)
    - [Serializable Class Methods](#serializable-class-methods)
      - [Static Methods](#static-methods)
      - [Instance Methods](#instance-methods)
    - [Standalone Functions](#standalone-functions-1)
    - [Available Naming Strategies](#available-naming-strategies)
  - [Limitations and troubleshooting](#limitations-and-troubleshooting)
  - [Contributing](#contributing)
  - [License](#license)
  - [Acknowledgments](#acknowledgments)

## Installation

```bash
npm install ts-serializable
```

### Runtime requirements

Use an ESM application (`"type": "module"` in `package.json` or `.mts` files). The project tests Node.js 22, 24, 26 and the latest stable release. For browser builds, compile decorators with TypeScript or a compatible transpiler. No metadata polyfill is required.

The runtime needs `WeakMap` and `Object.hasOwn`. `@jsonProperty(Object)` and copying object-valued converter output use `structuredClone`. Aggregate errors require `AggregateError`. Multipart uploads need `FormData` and, for file fields, `File`. Include DOM types or equivalent platform declarations when compiling code using those APIs.

### Decorator modes

Use the same public imports in both modes, including `@jsonConverter` and `@jsonLazyType`. The following `tsconfig.json` uses standard decorators (TypeScript 5.0+):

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

Metadata lives in private `WeakMap` registries. For programmatic registration use `jsonName("login")(User.prototype, "name")` on a prototype or `jsonName("login")(user, "name")` on one instance.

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

`@jsonProperty` checks input against its arguments at runtime. The decorator typings also reject clearly incompatible declarations such as `@jsonProperty(Number)` on a `string` field or `@jsonConverter(bigIntConverter)` on a `number` field. This is a compatibility check, not a proof of equality: overlapping unions, dynamically supplied types and non-public legacy fields may still need manual review. TypeScript annotations alone do not validate JSON. Validate business rules such as a minimum price separately.

```typescript
import { Serializable, jsonProperty } from "ts-serializable";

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

Initialize decorated fields so they exist on every instance. Missing keys and rejected values normally leave the **current** value untouched. On a new object this is its initial value. On an existing object it may be a previous update. `DefaultValueHandling.Populate` resets missing fields, not invalid ones.

```typescript
import { ErrorHandling, Serializable, jsonProperty } from "ts-serializable";

class Counter extends Serializable {
    @jsonProperty(Number) count = 0;
}
const counter = Counter.fromJSON({ count: 30 });
counter.fromJSON({ count: "bad" }, { errorHandling: ErrorHandling.Ignore });
console.log(counter.count); // 30, not 0
```

### Error Handling

`fromJSON` returns the model. Set `errorHandling` on a call, on the root class with `@jsonObject`, or on `Serializable.defaultSettings` (in that order of precedence). The selected policy applies to the whole input, including nested classes and arrays. It also applies to the standalone `fromJSON` function and to decoded input in `fromString`.

| `ErrorHandling` | On invalid input |
| --- | --- |
| `Ignore` | Keep the previous field value and continue silently. |
| `Warning` (default) | Keep the previous value and call `onError` if configured, otherwise use `console.warn`. |
| `ThrowAggregate` | Process the remaining fields, then throw one native `AggregateError` containing `DeserializationError` instances, even for a single error. |

Only `Warning` calls `onError(error: DeserializationError)`. It works with plain classes too. A per-call handler takes precedence over `@jsonObject({ onError })`, then `Serializable.defaultSettings.onError`. Nested models inherit the containing model's handler unless they specify their own. `logLevel` filters console output only. If the callback throws, the exception propagates immediately.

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
const issues: DeserializationError[] = [];
const order = Order.fromJSON(input, { errorHandling: ErrorHandling.Ignore });
console.log(order.prices, order.name); // [], ""
try {
    Order.fromJSON(input, { errorHandling: ErrorHandling.ThrowAggregate });
} catch (error) {
    if (!(error instanceof AggregateError)) throw error;
    for (const issue of error.errors) {
        if (issue instanceof DeserializationError) {
            issues.push(issue);
            console.log(issue.path, issue.expectedTypes, issue.actualType);
            // prices[1], ["Number"], string
            // name, ["String"], boolean
        }
    }
}
```

Updates are not transactional: valid fields on an existing instance are applied even if the operation ends with an `AggregateError`. The policy covers type mismatches, failed writes to non-writable fields, input converter failures and unknown keys or cycles configured as errors. Malformed text passed to `fromString` still throws `SyntaxError`. Exceptions from constructors, getters, setters and user overrides propagate.

## Decorators

### Supported types

| Declaration | Accepted input and result |
| --- | --- |
| `String`, `Number`, `Boolean` | Matching primitives or boxed values; no string-to-number coercion. |
| `Date` | A valid `Date` or parseable date string. Use a converter for numeric timestamps. |
| `Object` | A cloneable plain record, including one with a null prototype. Not an array, model or `null`. |
| `User` | A record to populate into a zero-argument model, or a compatible instance. |
| `File` | An existing instance. JSON text cannot reconstruct file contents. |
| `[User]`, `[[Number]]` | Arrays of matching elements. Each nested pair of brackets adds a dimension. |
| `null`, `undefined` | Explicit nullish values, not missing fields. JSON text cannot represent `undefined`. |
| `@jsonConverter(...)` | A custom wire representation, including the built-in bigint, URL, Map and Set converters. |

**Precedence:** `@jsonConverter` owns both directions and overrides `@jsonProperty` and `@jsonLazyType`. Use only one of the latter two on a field. `@jsonName` overrides naming strategies. `@jsonIgnore` excludes a field from JSON and FormData **output only**, before conversion. It does not prevent an input decorator from assigning that field.

### @jsonProperty

`@jsonProperty(...types: AcceptedTypes[])` declares the accepted input alternatives. These fields go inside a model; `Address` is a nested class, as in [Nested Objects](#nested-objects).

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

For decoded JSON, types are tried in declaration order. The first match wins, including `null` or `undefined` if explicitly declared. For example `@jsonProperty(String, Date)` keeps even a valid ISO string as a string. If no alternative matches, the property keeps its current value and the [error handling policy](#error-handling) applies.

- `@jsonProperty([Number], [String])` accepts an array of numbers or an array of strings. Use `@jsonProperty([Number, String])` to allow both types in the same array.
- `@jsonProperty(Date, String)` converts valid dates and keeps other strings unchanged. An invalid `Date` instance is not a valid match for `Date`.
- `@jsonProperty(Object)` copies a plain record and its nested data using `structuredClone`. Declare `null` or an array separately, for example `@jsonProperty(Object, [Object], null)`.
- Use a zero-argument constructor for models populated from JSON. For types such as `File`, pass an existing instance instead.

#### Choosing between classes

A live instance prefers its exact declared constructor, then a compatible base class. This also applies to array elements. JSON text loses that identity: `@jsonProperty(Email, Phone)` normally accepts a plain record as `Email` first, even if it only contains phone fields. To skip a class that does not recognize all supplied keys, enable `MissingMemberHandling.Error`. Both original field names and mapped names count.

```typescript
import { MissingMemberHandling, Serializable, jsonProperty } from "ts-serializable";

class Email { @jsonProperty(String) email = ""; }
class Phone { @jsonProperty(String) number = ""; }
class Contact extends Serializable {
    @jsonProperty(Email, Phone) primary: Email | Phone = new Email();
}

const contact = Contact.fromJSON({ primary: { number: "555" } }, {
    missingMemberHandling: MissingMemberHandling.Error
});
console.log(contact.primary instanceof Phone); // true
```

This checks keys, not field values or required fields. Missing fields are allowed. If several classes accept the same keys, the first still wins. `@jsonProperty([Email], [Phone])` requires one alternative to accept the entire array. For overlapping shapes, use `@jsonConverter` with an explicit type field such as `kind` instead of relying on inference.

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

`@jsonIgnore()` omits a property from both output formats.

```typescript
import { Serializable, jsonIgnore, jsonProperty } from "ts-serializable";

class User extends Serializable {
    @jsonProperty(String)
    public username: string = '';

    @jsonIgnore()
    public password: string = ''; // Won't be included in toJSON()
}
```

### @jsonName

`@jsonName(name: string)` specifies a custom input and output key. Keep output names unique. If two fields map to one key, JSON keeps the last value, FormData appends both, and reading the key can populate both fields.

```typescript
import { Serializable, jsonName, jsonProperty } from "ts-serializable";

class User extends Serializable {
    @jsonName("user_id")
    @jsonProperty(Number)
    public userId: number = 0; // Maps to "user_id" in JSON
}
```

### @jsonObject

`@jsonObject(settings?: Partial<SerializationSettings>)` sets options for a class. A subclass inherits the nearest settings object unless it supplies its own. Class settings are not merged across multiple prototypes.

```typescript
import { Serializable, SnakeCaseNamingStrategy, jsonObject, jsonProperty } from "ts-serializable";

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

    // Missing or invalid input keeps the current value by default.
    @jsonProperty(Number, null)
    public id: number | null = null;

    @jsonProperty(String)
    public firstName: string = '';

    @jsonProperty(String)
    public familyName: string = '';

    @jsonProperty(String, void 0)
    public lastName?: string = void 0;

    @jsonProperty(Date)
    public birthdate: Date = new Date();

    @jsonProperty([String])
    public tags: string[] = [];

    @jsonProperty(Address, null)
    public address: Address | null = null;

    public getFullName(): string {
        return [
            this.firstName,
            this.familyName,
            this.lastName
        ].filter(Boolean).join(' ');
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

**Usage with class constructor:** reuse `Product`, `json` and `fromJSON` from the previous example.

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
- Populates fields declared with `@jsonProperty`, `@jsonLazyType` or `@jsonConverter`, even when `@jsonIgnore` hides them on output
- Supports naming strategies
- Handles nested objects and arrays
- Returns the model type inferred from the instance or constructor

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

**Alternative approach using instance:** replace the constructor call and the following statements above, reusing the imports, `ApiRequest` and `apiData`.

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
import { Serializable, SnakeCaseNamingStrategy, jsonName, jsonObject, jsonProperty } from "ts-serializable";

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

### Custom naming strategy

The library looks up the model field's `toJsonName` on input as well as output. `fromJsonName` is available for callers that need the inverse mapping.

```typescript
import { type INamingStrategy, Serializable, jsonProperty } from "ts-serializable";

const prefixed: INamingStrategy = {
    toJsonName: name => `api_${name}`,
    fromJsonName: key => key.replace(/^api_/, "")
};
class Account extends Serializable {
    @jsonProperty(String) name = "";
}
const options = { namingStrategy: prefixed };
const account = Account.fromJSON({ api_name: "Ada" }, options);
console.log(account.toJSON(options)); // { api_name: "Ada" }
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

For a `Serializable` model, use its `toFormData()` method. This browser example expects a file input and a server endpoint:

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

**Resulting FormData entries when a file is selected:**

```text
name: "John Doe"
age: "30"
avatar: [File object]
```

### Complex Object Graphs

Nested properties use dot notation. Object arrays use numeric indices by default. These sample files can be replaced with files from an upload control:

```typescript
import { Serializable, jsonProperty, jsonIgnore } from "ts-serializable";

const resumeFile = new File(["resume"], "resume.pdf", { type: "application/pdf" });
const idCardFile = new File(["id"], "id-card.jpg", { type: "image/jpeg" });
const photoFile = new File(["photo"], "photo.jpg", { type: "image/jpeg" });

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

Using `employee` from [Complex Object Graphs](#complex-object-graphs), prefix every form field name:

```typescript
const prefixedForm = employee.toFormData("employee");

// Results in:
// employee.firstName: "John"
// employee.lastName: "Doe"
// employee.homeAddress.street: "123 Main St"
// etc.
```

### Appending to Existing FormData

Using the same `employee`, append to an existing `FormData` instance:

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

With the default settings, FormData uses these conversions:

| Type | Conversion |
|------|------------|
| `string`, `number`, `boolean` | Converted to string |
| `File` | Added as-is (native File object) |
| `Date` | ISO strings by default, `/Date(ms)/` with `MicrosoftDateFormat`. Invalid dates are skipped. |
| `null` | Skipped (not added to FormData) |
| `undefined` | Skipped (not added to FormData) |
| Flat array of scalar values, dates or files | One entry per item under the same key, e.g. `tags` |
| Array of objects or nested arrays | Indexed paths, e.g. `items[0].id` or `rows[0][1]` |
| `Object` | Properties added with dot notation |

Set `arrayFormat` in the [output options](#output-options) to match the server's field naming convention. These are the literal keys before multipart encoding:

| `ArrayFormat` | `tags: ["a", "b"]` | `items: [{ id: 1 }]` | `rows: [[1]]` |
| --- | --- | --- | --- |
| `Auto` | `tags`, `tags` | `items[0].id` | `rows[0][0]` |
| `Repeat` | `tags`, `tags` | `items.id` | `rows` |
| `Indices` | `tags[0]`, `tags[1]` | `items[0].id` | `rows[0][0]` |
| `Brackets` | `tags[]`, `tags[]` | `items[].id` | `rows[][]` |

`toJSON()` returns a JavaScript object, not a string or a deep clone. It transforms decorated nested fields, can reuse unchanged values, and calls nested `Serializable.toJSON` overrides. Delegate to `super.toJSON()` to retain the active path and cycle policy. Native and third-party hooks, such as `Date.toJSON`, are left to `JSON.stringify` by default.

`JSON.stringify` preserves `null`, omits `undefined` object fields and turns `undefined` array elements into `null`. JSON does not transmit file contents. FormData flattens paths, skips nullish values and appends files as binary parts. It applies field converters, aliases, naming strategies and exclusions directly, without invoking custom `toJSON()` methods.

## Additional Features

### Deep Copy

Use a new instance to copy the data described by the decorators. For the `User` in Quick Start:

```typescript
const originalUser = User.fromJSON({ firstName: "John", age: 30 });
const copiedUser = User.fromJSON(originalUser);
copiedUser.firstName = "Jane";
console.log(originalUser.firstName); // John
```

- Declared arrays, valid dates and nested zero-argument models are rebuilt. For `Object`, `structuredClone` copies the record. A `DataCloneError` is a field mismatch.
- Converted model fields go through the source `serialize` and destination `deserialize` exactly once. Object-valued wire data must support `structuredClone`. Encoding and cloning exceptions propagate. Plain input is already wire data, so it goes straight to `deserialize`.
- A field with both `@jsonIgnore` and an input decorator is copied from a live instance, but not from its `toJSON()` output. Undecorated fields keep their new initial values.
- Existing instances with required constructor arguments, such as `File`, can retain their identity. Construct such a root yourself and pass it to `fromJSON(instance, data)`.
- Shared siblings may be rebuilt independently. Active ancestor references follow [referenceLoopHandling](#configuration-settings); JSON `$ref` markers are not decoded back into links. `toJSON()` alone is not a copy operation.

### Nested Objects

Each nested model can have its own decorators:

```typescript
import { Serializable, jsonProperty } from "ts-serializable";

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
import { Serializable, jsonProperty } from "ts-serializable";

class User {
    @jsonProperty(String) firstName = "";
    @jsonProperty(String) lastName = "";
    @jsonProperty(Number) age = 0;
}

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
console.log(team.members[1].firstName); // Jane
```

## API Reference

### Public types

Import these from `ts-serializable`. Use `import type` for type-only dependencies.

| Export | Purpose |
| --- | --- |
| `AcceptedType`, `AcceptedTypes` | A single type token or a recursive array declaration for [input fields](#supported-types). |
| `JsonConverter<T, Wire>` | Convert a model value `T` to a wire representation and validate unknown input. `Wire` defaults to `unknown`. |
| `INamingStrategy` | Define a [custom key mapping](#custom-naming-strategy). |
| `SerializationSettings` | Options class. Pass `Partial<SerializationSettings>` for [local overrides](#configuration-settings). |
| `DeserializationError` | `TypeError` with `path`, `reason`, `expectedTypes` and `actualType`. See [structured errors](#structured-errors). |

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

  See [standalone examples](#standalone-functions) for both forms.

- **`toJSON(obj: object, settings?: Partial<SerializationSettings>): Record<string, unknown>`**

  Serializes an object to a plain JavaScript object.

- **`classToFormData(obj: object, formPrefix?: string, formData?: FormData, settings?: Partial<SerializationSettings>): FormData`**

  Converts an object to `FormData`. If you supply an existing form, the function appends fields to it and returns the same instance.

### Available Naming Strategies

- `SnakeCaseNamingStrategy` - Converts to snake_case
- `CamelCaseNamingStrategy` - Converts to camelCase
- `PascalCaseNamingStrategy` - Converts to PascalCase
- `KebabCaseNamingStrategy` - Converts to kebab-case

## Limitations and troubleshooting

| Symptom | What to check |
| --- | --- |
| A field is never populated | Initialize it, declare an input decorator and check the mapped wire key. `@jsonName` alone does not enable input. |
| A value changes type unexpectedly | Match the field annotation to its decorator. Use a converter for coercion or custom validation. |
| The wrong class is selected | JSON text cannot carry a prototype. Check [class alternatives](#choosing-between-classes) and use a discriminator for ambiguous shapes. |
| An update is rejected | Check `onError`, `errorHandling` and property writability. Frozen fields cannot be updated. |
| Missing or duplicate form fields | `null` and `undefined` are skipped. Use `getAll` for repeated keys and check [array formats](#special-type-handling). |
| Decorator compilation fails | Check [compiler flags](#decorator-modes) and avoid `emitDecoratorMetadata` in standard mode. |

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

Special thanks to all contributors and users of this library.
