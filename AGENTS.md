# ts-serializable

These instructions apply to the entire repository. This TypeScript ESM library maps JSON to and from decorated models and serializes them to FormData in browsers and Node.js.

## Code and API

- Write simple, human-readable code. Prefer descriptive names, explicit control flow and small functions with one purpose. Choose the simplest correct implementation. Avoid clever shortcuts, speculative abstractions and unrelated refactoring.
- Follow the existing TypeScript and ESLint conventions. Use strict types, `import type` for types and `.js` extensions in relative ESM imports. Keep public JSDoc, README examples and test names in English.
- Treat `src/index.ts` and the emitted declarations as the public API. Preserve exports, signatures and user overrides unless a breaking change is explicitly requested. Test imports from `ts-serializable`, not just internal modules.
- Keep `Serializable` a thin facade. Share the JSON and FormData implementations with `fromJSON`, `toJSON` and `classToFormData`. Support plain classes as well as subclasses. Do not duplicate traversal or conversion logic in wrappers.
- Keep metadata access in `src/core/Metadata.ts` and naming precedence in `src/core/SettingsResolver.ts`. Preserve `@jsonName` precedence and distinguish an absent strategy from an explicit `null`.
- Keep type matching separate from fallback. `NOT_MATCHED` is distinct from valid `null` and `undefined`. Try alternatives in order. Only the owning field reports a final mismatch and retains its previous value.

## Decorator compatibility

The library must support **Legacy Decorators**, **Standard Decorators** and **mixed applications** through the same public imports and decorator syntax. Preserve all three modes at least until the relevant compatibility issues are resolved in **both Next.js and TypeORM**. Do not drop support automatically after an upstream release. Require verified compatibility and an explicit maintainer decision.

The implementation uses private `WeakMap` registries and supports both decorator conventions. Keep the library independent of `reflect-metadata` and `Symbol.metadata`. Verify each mode with the installed-package tests in `tests/typings/decorators.types.ts`.

| Consumer | Required behavior |
| --- | --- |
| Legacy | Support `experimentalDecorators: true` both with and without `emitDecoratorMetadata`. Projects using Next.js or TypeORM must not have to disable metadata emission, remove `reflect-metadata` or rewrite their models. |
| Standard | Support TypeScript's standard decorator signatures with `experimentalDecorators` off or omitted and `emitDecoratorMetadata` off or omitted. Do not depend on inferred `design:type` metadata. |
| Mixed | Models compiled in either mode must work together in one application, with one installed copy of this library, regardless of load order. A legacy parent may contain a standard child and vice versa, including in arrays. |

- TypeScript selects the decorator convention per compilation, not per decorator. For mixed tests, compile separate fixtures with their own settings and load both outputs in the same process. Do not combine incompatible compiler flags or require an application-wide mode switch.
- Keep `@jsonProperty`, `@jsonName`, `@jsonIgnore` and `@jsonObject` consistent across modes. Adapt the registration signatures at the decorator boundary. Share metadata lookup and serialization rules. Do not select a mode based on the presence of `Reflect.getMetadata` or the first decorator called.
- Preserve inherited metadata, subclass overrides and instance isolation. Do not overwrite another library's metadata or mutate a base class's metadata when decorating a subclass. Keep the existing reflection contract until a replacement is explicitly approved and tested.
- For decorator changes, test the installed package's declarations and runtime behavior in each mode. Cover mixed nesting in both directions, inheritance, JSON round trips, FormData and coexistence with a legacy decorator that reads emitted metadata. Report any unverified configurations explicitly.

## Verification

- Use npm and the checked-in lockfile. Run `npm ci` for a clean install. See `CONTRIBUTING.md` and `.github/workflows/test-pr.yml` for the supported Node.js matrix.
- Add a regression test for each fix. Update affected tests after every implementation stage. Do not weaken assertions, disable strict checks or skip failing scenarios to obtain a passing run.
- For code changes, run `npm run lint`, `npm run typecheck`, `npm run build`, `npm test`, `npm pack --dry-run` and `npm run test:package` in order. `npm run test:types` combines the build and installed-package checks. The runtime test loader alone does not type-check the project.
- Update README examples and `tests/typings` when public behavior changes. Use `npm run coverage` for branch coverage and `npm run benchmark` for performance changes. Measure before and after; never cache per-call settings or instance-specific metadata by class alone.

## Git and releases

- Preserve unrelated work and the existing Git index. Stage, commit, push or publish only when requested. For a staged-only commit, do not add files. Follow Conventional Commits.
- Do not edit `CHANGELOG.md` manually or bump versions as part of feature work. `cliff-jumper` manages the changelog and version during release. Do not edit generated `dist/` or `coverage/` output by hand.
