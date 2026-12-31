# Changelog

All notable changes to this project will be documented in this file.

## [6.0.2] - 2026-12-31

### 🐛 Bug Fixes

- *(ci)* Locate the packed archive on npm 10 and gate merges on all tests

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump minimatch from 11.0.10 to 11.0.31
- *(deps)* Bump github/codeql-action from 4.39.6 to 4.39.7
- *(deps)* Bump lewagon/wait-on-check-action from 1.9.0 to 1.9.1
- *(deps)* Merge minimatch and CI action updates (#94, #92, #67)

# Changelog

All notable changes to this project will be documented in this file.

## [6.0.1] - 2026-12-26

### ⚙️ Miscellaneous Tasks

- Unify package validation before releases and in pull requests

# Changelog

All notable changes to this project will be documented in this file.

## [6.0.0] - 2026-12-20

### 🚀 Features

- Support legacy and standard decorators without reflect-metadata
- [**breaking**] Add serialization options, converters and structured error handling

### 🐛 Bug Fixes

- Stabilize typed deserialization and nested JSON and FormData output
- Restore classToFormData and cache deserialization strategies
- Preserve converted values, subclass types and circular references

### 🚜 Refactor

- Replace Serializable inheritance layers with composable serializers
- Remove property helpers from Serializable

### 🧪 Testing

- Expand serialization coverage and isolate known regressions

### ⚙️ Miscellaneous Tasks

- Verify types, coverage and packed library across Node.js versions

# Changelog

All notable changes to this project will be documented in this file.

## [5.0.0] - 2026-12-19

### 🚀 Features

- [**breaking**] Refactor the internal structure of Serializable to simplify working with it

### 🚜 Refactor

- Replace the if/else chain of deserializeProperty with strategies

### ⚙️ Miscellaneous Tasks

- *(deps)* Bump github/codeql-action from 4.39.5 to 4.39.6 (#91)

# Changelog

All notable changes to this project will be documented in this file.

## [4.6.0] - 2026-12-06

### 🚀 Features

- Run tests through TypeScript module hooks instead of ts-node

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump js-yaml from 4.3.1 to 4.3.2 (#75)
- *(deps-dev)* Bump smol-toml from 1.7.1 to 1.9.1 (#77)
- *(deps)* Bump brace-expansion (#78)
- *(deps)* Bump github/codeql-action from 4.38.2 to 4.38.3 (#79)
- *(deps)* Bump github/codeql-action from 4.38.3 to 4.39.0 (#80)
- *(deps)* Bump github/codeql-action from 4.39.0 to 4.39.1 (#82)
- *(deps-dev)* Bump fast-uri from 3.1.7 to 3.1.9 (#83)
- *(deps)* Bump github/codeql-action from 4.39.1 to 4.39.3 (#84)
- *(deps)* Bump github/codeql-action from 4.39.3 to 4.39.4 (#85)
- *(deps)* Bump minimatch, @typescript-eslint/utils, @typescript-eslint/eslint-plugin, @typescript-eslint/parser and typescript-eslint (#86)
- *(deps)* Bump github/codeql-action from 4.39.4 to 4.39.5 (#87)
- *(deps-dev)* Bump cross-spawn from 7.0.6 to 7.1.2 (#88)

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.17] - 2026-10-02

### ⚙️ Miscellaneous Tasks

- *(deps)* Bump github/codeql-action from 4.37.4 to 4.37.6 (#64)
- *(deps)* Bump github/codeql-action from 4.37.6 to 4.37.7 (#66)
- *(deps)* Bump github/codeql-action from 4.37.7 to 4.37.8 (#68)
- *(deps)* Bump github/codeql-action from 4.37.8 to 4.37.9 (#70)
- *(deps-dev)* Bump fast-uri from 3.1.5 to 3.1.7 (#71)
- *(deps)* Bump github/codeql-action from 4.37.9 to 4.38.0 (#72)
- *(deps)* Bump github/codeql-action from 4.38.0 to 4.38.1 (#73)
- *(deps)* Bump github/codeql-action from 4.38.1 to 4.38.2 (#74)

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.16] - 2026-08-08

### ⚙️ Miscellaneous Tasks

- *(deps)* Bump version to 4.5.15 and update dependencies

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.15] - 2026-08-07

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 2 updates (#54)
- *(deps)* Bump lewagon/wait-on-check-action from 1.8.0 to 1.8.1 (#55)
- *(deps)* Bump actions/setup-node from 6 to 7 (#57)
- *(deps-dev)* Bump fast-uri from 3.1.3 to 3.1.4 (#59)
- *(deps)* Bump lewagon/wait-on-check-action from 1.8.1 to 1.9.0 (#60)
- *(deps)* Bump github/codeql-action from 4 to 4.37.4 (#61)
- *(deps)* Bump brace-expansion (#62)
- *(deps)* Update dev dependencies and lockfile versions

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.14] - 2026-07-02

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 2 updates (#36)
- *(deps)* Bump lewagon/wait-on-check-action from 1.6.0 to 1.6.1 (#37)
- *(deps-dev)* Bump @favware/cliff-jumper (#38)
- *(deps)* Bump dependabot/fetch-metadata from 2 to 3 (#39)
- *(deps-dev)* Bump the development-dependencies group with 2 updates (#40)
- *(deps)* Bump lewagon/wait-on-check-action from 1.6.1 to 1.7.0 (#41)
- *(deps-dev)* Bump the development-dependencies group with 2 updates (#42)
- *(deps-dev)* Bump the development-dependencies group with 3 updates (#43)
- *(deps-dev)* Bump the development-dependencies group with 4 updates (#44)
- *(deps-dev)* Bump the development-dependencies group with 3 updates (#45)
- *(deps-dev)* Bump @swc/core in the development-dependencies group (#46)
- *(deps-dev)* Bump the development-dependencies group with 3 updates (#47)
- *(deps-dev)* Bump @swc/core in the development-dependencies group (#48)
- *(deps-dev)* Bump js-yaml from 4.1.1 to 4.2.0 (#49)
- *(deps)* Bump lewagon/wait-on-check-action from 1.7.0 to 1.8.0 (#50)
- *(deps-dev)* Bump the development-dependencies group with 2 updates (#51)
- *(deps)* Bump actions/checkout from 6 to 7 (#52)
- *(deps-dev)* Bump the development-dependencies group with 2 updates (#53)

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.13] - 2026-04-02

### ⚙️ Miscellaneous Tasks

- *(deps)* Bump minimatch (#28)
- *(deps-dev)* Bump the development-dependencies group with 2 updates (#29)
- *(deps-dev)* Bump the development-dependencies group with 3 updates (#30)
- *(deps-dev)* Bump the development-dependencies group with 3 updates (#31)
- *(deps-dev)* Bump flatted from 3.3.3 to 3.4.2 (#32)
- *(deps-dev)* Bump the development-dependencies group with 2 updates (#33)
- *(deps)* Bump picomatch from 4.0.3 to 4.0.4 (#34)
- *(deps)* Bump lewagon/wait-on-check-action from 1.4.1 to 1.6.0 (#35)

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.12] - 2026-02-23

### ⚙️ Miscellaneous Tasks

- Update README and CHANGELOG formatting

# Changelog

All notable changes to this project will be documented in this file.

## [4.5.11] - 2026-02-23

### ⚙️ Miscellaneous Tasks

- Update test configuration and dependencies

## [4.5.10] - 2026-01-17

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.5.10

## [4.5.9] - 2026-01-13

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 3 updates (#24)
- *(ts-serializable)* Release ts-serializable@4.5.9

## [4.5.8] - 2026-01-06

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 3 updates (#23)
- *(ts-serializable)* Release ts-serializable@4.5.8

## [4.5.7] - 2025-12-30

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump @labeg/code-style (#22)
- *(ts-serializable)* Release ts-serializable@4.5.7

## [4.5.6] - 2025-12-23

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 2 updates (#21)
- *(ts-serializable)* Release ts-serializable@4.5.6

## [4.5.5] - 2025-12-16

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump @labeg/code-style (#20)
- *(ts-serializable)* Release ts-serializable@4.5.5

## [4.5.4] - 2025-12-14

### 📚 Documentation

- *(README)* Remove emojis from section headers for consistency

### ⚙️ Miscellaneous Tasks

- *(workflows)* Update cron schedules for CodeQL and npm publish workflows
- *(ts-serializable)* Release ts-serializable@4.5.4

## [4.5.3] - 2025-12-13

### 🚜 Refactor

- *(DeserializeProperty)* Update ESLint directives for better readability

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.5.3

## [4.5.2] - 2025-12-09

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 2 updates (#19)
- *(ts-serializable)* Release ts-serializable@4.5.2

## [4.5.1] - 2025-12-07

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump the development-dependencies group with 5 updates (#18)
- *(ts-serializable)* Release ts-serializable@4.5.1

## [4.5.0] - 2025-12-07

### 🐛 Bug Fixes

- Update README badges for npm downloads, license, and CI workflows

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.5.0

## [4.4.1] - 2025-11-15

### ⚙️ Miscellaneous Tasks

- *(deps-dev)* Bump js-yaml from 4.1.0 to 4.1.1
- *(ts-serializable)* Release ts-serializable@4.4.1

## [4.4.0] - 2025-10-18

### 🚀 Features

- Add issue templates for bug reports and feature requests, and enhance contribution guidelines

### ⚙️ Miscellaneous Tasks

- Update Dependabot schedule to run on Tuesdays, remove .npmignore, and enhance package.json
- *(ts-serializable)* Release ts-serializable@4.4.0

## [4.3.2] - 2025-10-07

### 🚀 Features

- Enhance fromJSON function to accept class constructors for deserialization

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.3.2

## [4.3.1] - 2025-10-07

### 🐛 Bug Fixes

- Update import paths to include .js extension for compatibility

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.3.1

## [4.3.0] - 2025-10-07

### 🚀 Features

- Add toJSON function and refactor Serializable class to utilize it
- Export toJSON function in index.ts

### 🐛 Bug Fixes

- Correct import path for getPropertyName function and add UserSimple model with tests

### 🚜 Refactor

- Reorganize functions and improve serialization methods in Serializable class
- Enhance documentation for methods in Serializable class and related functions

### 📚 Documentation

- Update README.md to enhance features, installation instructions, and usage examples

### ⚙️ Miscellaneous Tasks

- Update devDependencies to latest versions
- *(ts-serializable)* Release ts-serializable@4.3.0

## [4.2.2] - 2025-09-07

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.2.2

## [4.2.1] - 2025-07-17

### 🐛 Bug Fixes

- ClassToFormData to use nested arrays in formdata and enable array assertions in tests

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.2.1

## [4.2.0] - 2025-04-10

### ⚙️ Miscellaneous Tasks

- Update dependencies and improve type definitions
- *(ts-serializable)* Release ts-serializable@4.2.0

## [4.1.0] - 2025-04-10

### 🚀 Features

- Update dependencies versions
- Enhance documentation with detailed comments for serialization classes and decorators

### 🐛 Bug Fixes

- Correct typos and improve clarity in README documentation

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.1.0

## [4.0.0] - 2025-03-25

### 🚀 Features

- [**breaking**] Drop support class mutation by jsonObject decorator
- Update dependencies versions

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@4.0.0

## [3.7.3] - 2025-01-03

### 🐛 Bug Fixes

- Remove duplicated node module check

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.7.3

## [3.7.2] - 2025-01-01

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.7.2

## [3.7.1] - 2025-01-01

### ⚙️ Miscellaneous Tasks

- Update actions version
- *(ts-serializable)* Release ts-serializable@3.7.1

## [3.7.0] - 2025-01-01

### 📚 Documentation

- Update readme

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.7.0

## [3.6.0] - 2024-12-31

### 🚀 Features

- Replace mocha by native node test runner
- Add support serialization to FormData

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.6.0

## [3.5.0] - 2024-12-30

### 🚀 Features

- Update eslintconfig, format code with new config

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.5.0

## [3.4.0] - 2024-12-26

### 🚀 Features

- Update dependencies versions, new config for eslint 9

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.4.0

## [3.3.0] - 2024-10-05

### 🚀 Features

- Update dependencies versions

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.3.0

## [3.2.3] - 2024-06-02

### ⚙️ Miscellaneous Tasks

- Sync package-lock
- *(ts-serializable)* Release ts-serializable@3.2.3

## [3.2.2] - 2024-06-02

### 📚 Documentation

- Update README

### ⚙️ Miscellaneous Tasks

- Update dependencies versions
- *(ts-serializable)* Release ts-serializable@3.2.2

## [3.2.1] - 2024-06-02

### ⚙️ Miscellaneous Tasks

- *(ts-serializable)* Release ts-serializable@3.2.1

## [3.2.0] - 2024-06-02

### 🐛 Bug Fixes

- Begin use cliff-jumper for generate changelog and version

### ⚙️ Miscellaneous Tasks

- Use cliff-jumper instead of git-cliff
- Test cliff-jumper
- *(ts-serializable)* Release ts-serializable@3.2.0

## [3.1.0] - 2024-06-02

### 🚀 Features

- Replace standart-version by git-cliff for generation changelog

### ⚙️ Miscellaneous Tasks

- Fix got-cliff bump
- Git-cliff
- *('ts-serializable')* Release 'ts-serializable'@3.1.0

## [3.0.59] - 2024-06-02

### ⚙️ Miscellaneous Tasks

- *(release)* 3.0.59

## [3.0.58] - 2024-06-02

### 🚀 Features

- *(ci)* Initialize publish and generate changelog over github actions

### ⚙️ Miscellaneous Tasks

- *(release)* 3.0.58

## [3.0.57] - 2024-06-02

### 🚀 Features

- Add support mocha test explorer, rename tests files, add generated test files from PR
- *(*)* Npm publish over github actions

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Remove unused dom lib from tsconfig, skip test generated files
- Add comment in test
- Add dist to gitignore
- *(release)* 3.0.57

## [3.0.55] - 2024-04-21

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.53] - 2024-04-21

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.51] - 2023-12-16

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.49] - 2023-12-16

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Update version of packages
- Update code for new code style
- Bump dependencies

## [3.0.47] - 2023-12-02

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.45] - 2023-12-02

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Update codestyle for new eslint version
- Bump dependencies

## [3.0.43] - 2023-09-01

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.41] - 2023-09-01

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.39] - 2023-09-01

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.37] - 2023-09-01

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Update codestyle for new codestyle config
- Bump dependencies

## [3.0.35] - 2023-07-14

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies
- Bump version and publish to npm
- Bump dependencies
- Bump version and publish to npm
- *(deps)* Bump stylelint from 15.9.0 to 15.10.1
- Bump dependencies
- Bump version and publish to npm
- Bump dependencies

## [3.0.27] - 2023-02-09

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.25] - 2023-02-09

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.23] - 2023-02-08

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.21] - 2023-02-08

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.19] - 2023-02-08

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.17] - 2022-12-10

### 🚀 Features

- Add fromString and toString methods

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.15] - 2022-11-22

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.13] - 2022-11-22

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.11] - 2022-11-22

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Disable src from npm package
- Bump dependencies

## [3.0.9] - 2022-11-21

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.7] - 2022-11-21

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.5] - 2022-11-21

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.3] - 2022-11-21

### ⚙️ Miscellaneous Tasks

- Bump version and publish to npm
- Bump dependencies

## [3.0.1] - 2022-11-21

### 🚀 Features

- [**breaking**] Make type module

### 🐛 Bug Fixes

- Bump version and publish to npm
- Test for mocha in esm

### ⚙️ Miscellaneous Tasks

- Bump dependencies

## [2.0.67] - 2022-06-22

### 🐛 Bug Fixes

- Bump version and publish to npm
- Bump dependencies

## [2.0.65] - 2022-06-22

### 🐛 Bug Fixes

- Bump version and publish to npm
- Bump dependencies

## [2.0.63] - 2022-06-02

### 🐛 Bug Fixes

- Bump version and publish to npm
- Bump dependencies

## [2.0.61] - 2022-06-02

### 🐛 Bug Fixes

- Bump version and publish to npm
- Bump dependencies

## [2.0.59] - 2022-06-02

### 🐛 Bug Fixes

- Bump version and publish to npm
- Bump dependencies

## [2.0.57] - 2022-05-18

### 🐛 Bug Fixes

- Bump dependencies

### ⚙️ Miscellaneous Tasks

- Minor eslint rule fixes

## [2.0.49] - 2022-03-16

<!-- generated by git-cliff -->
