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
