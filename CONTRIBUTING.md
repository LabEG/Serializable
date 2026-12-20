# Contributing to ts-serializable

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

## Code of Conduct

By participating in this project, you agree to abide by our [Code of Conduct](./CODE_OF_CONDUCT.md).

## How to Contribute

### Reporting Bugs

Before creating bug reports, please check the existing issues. When creating a bug report, include:

- **Clear title and description**
- **Steps to reproduce** the problem
- **Expected behavior** vs **actual behavior**
- **Code samples** that demonstrate the issue
- **Environment details** (Node.js version, npm version, OS)

### Suggesting Enhancements

Enhancement suggestions are welcome! Please provide:

- **Clear description** of the enhancement
- **Use cases** and why it would be useful
- **Possible implementation** approach (if you have ideas)

### Pull Requests

1. **Fork the repository** and create your branch from `master`
2. **Make your changes** following our coding standards
3. **Test your changes** by running `npm test`
4. **Commit your changes** using [Conventional Commits](https://www.conventionalcommits.org/):
   - `feat:` for new features
   - `fix:` for bug fixes
   - `docs:` for documentation changes
   - `chore:` for maintenance tasks
   - `refactor:` for code refactoring
5. **Push to your fork** and submit a pull request

## Development Setup

### Prerequisites

- Node.js (latest LTS recommended; CI tests 22.x, 24.x, 26.x and the latest stable release)
- npm

### Setup Steps

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/ts-serializable.git
cd ts-serializable

# Install dependencies
npm ci

# Run tests
npm test
```

## Performance measurements

Run `npm run benchmark` on an idle machine. It builds `dist`, then measures the public API with `node:perf_hooks` and `--expose-gc`. To compare two builds with the same driver, compile the reference checkout to a separate directory and pass its entry point:

```bash
node --expose-gc benchmarks/serialization.js /path/to/reference/dist/index.js
node --expose-gc benchmarks/serialization.js
node --expose-gc --import ./benchmarks/prototype-cache.js benchmarks/serialization.js
```

Each row reports a batch, not a single call. `ms` is the median of five batches after two warm-ups. Inputs are fixed, results checked outside the timer. `liveMiB` is the median of three separate changes in `heapUsed` after forced GC while retaining one batch of results. It includes the result array, not peak memory or total allocations. Warm caches are already present before each heap sample. Compare on the same Node release and hardware, not as a CI timing threshold.

The last command is a benchmark-only experiment with a prototype-keyed `WeakMap`. It assumes immutable metadata and uniform instances, which real applications cannot guarantee. The library only caches matching strategies by type, not field names, values, settings or paths. Keep `reflect-metadata` as the source of truth: late decorators on a base prototype and metadata on individual instances must remain visible. A replacement would need prototype traversal, instance precedence and a migration path for external metadata writers. TypeScript's standard field decorators receive a value and a context, not the legacy prototype and key. Supporting both requires a separate registration path and inheritance tests before changing `experimentalDecorators`.

Reference run: Node 26.12.1, Windows x64, Ryzen 7 5800X. The baseline uses the same per-call deserializer but filters strategies on every lookup. Each time range spans two runs in reverse order. Heap figures are from the first pair of runs, before/after. The serialization-only rows are controls, not evidence that strategy lookup changes serialization speed.

| Batch | Baseline ms | Cached strategies ms | Live MiB before / after |
|---|---:|---:|---:|
| 100,000 `Person.fromJSON` | 120.12–149.37 | 90.41–90.50 | 4.61 / 4.61 |
| 100,000 `fromJSON(PlainPerson)` | 102.37–106.14 | 80.20–80.85 | 4.61 / 4.61 |
| 100,000 `person.toJSON` | 133.94–188.14 | 132.71–136.40 | 6.11 / 6.11 |
| 100,000 `toJSON(plain)` | 119.91–136.27 | 121.20–124.96 | 6.11 / 6.11 |
| 10,000 nested DTOs | 54.47–58.29 | 44.56–45.09 | 3.79 / 3.79 |
| 1,000 arrays of 100 numbers | 17.77–18.36 | 9.35–9.67 | 1.20 / 1.19 |
| 1,000 arrays of 10 models | 15.87–18.92 | 12.68–12.88 | 0.67 / 0.67 |
| 100,000 camel case | 105.64–112.68 | 82.41–83.52 | 4.60 / 4.61 |
| 100,000 kebab case | 151.20–163.41 | 128.67–128.74 | 4.60 / 4.60 |
| 100,000 Pascal case | 121.57–127.44 | 92.48–93.24 | 4.60 / 4.60 |
| 100,000 snake case | 166.35–192.11 | 128.10–130.85 | 4.60 / 4.60 |

## Coding Standards

This project uses ESLint and TypeScript. Key principles:

### Code Style

- **TypeScript**: Always use proper types
- **Decorators**: Use reflect-metadata for decorator metadata
- **Testing**: Write tests for new features
- **Documentation**: Add JSDoc comments for public APIs

### Example

```typescript
// Good
class User extends Serializable {
    @jsonProperty(String)
    public name: string = '';
}

// Always include default values
@jsonProperty(Number)
public age: number = 0;
```

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
feat: add support for new ESLint rule
fix: correct TypeScript configuration issue
docs: update README with new examples
chore: upgrade dependencies
```

## Testing

Before submitting your PR:

```bash
# Run the same checks as CI after npm ci
npm run lint
npm run typecheck
npm run build
npm test
npm pack --dry-run
npm run test:package

# Print coverage for src and write coverage/lcov.info
npm run coverage

# Check for security vulnerabilities
npm audit
```

`npm run lint` never edits files. Use `npm run lint:fix` for automatic fixes.

`npm run test:package` packs the existing build, installs it in a temporary project with the local `reflect-metadata` peer, compiles README examples and runs Quick Start. Use `npm run test:types` to build first. `npm run test:regressions` also runs the serialization regression suite.

## Review Process

1. **Automated checks** run on every PR (tests, linting, security)
2. **Manual review** by maintainers
3. **Feedback** may be provided - please address comments
4. **Approval** - once approved, your PR will be merged

## Release Process

Releases are automated:

1. Maintainer merges PR to `master`
2. Version is bumped automatically
3. Changelog is generated
4. Package is published to npm
5. GitHub release is created

## Questions?

- Open an issue with the `question` label
- Check existing issues and discussions

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to ts-serializable! 🎉
