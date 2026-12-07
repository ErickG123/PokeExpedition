# Architecture Validation Tooling (`tools/architecture`)

Modular TypeScript AST-based architecture validator enforcing `ARCH-001` through `ARCH-015`.

## Structure

- `validators/ast-validator.mjs` — Core TypeScript AST scanner, dependency graph builder, and rule runner.
- `reporters/console-reporter.mjs` — Formats violations with rule code, file, line, column, description, and fix suggestion.
- `cli.mjs` — CLI entry point (`--report` supported for summary metrics).
- `tests/architecture-validator.test.mjs` — Positive and negative unit tests for all 15 rules.
