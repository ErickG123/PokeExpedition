# SPEC-EXP-20 — Quality Gates, Testes e Regressão

- `npm run format:check` (Prettier)
- `npm run lint` (ESLint)
- `npm run typecheck` (`tsc -b --noEmit`)
- `npm run architecture:check` (`ARCH-001`..`015`, 142 arquivos, 0 violações)
- `npm run architecture:test` (validador AST)
- `npm test` (Vitest via `ng test --watch=false`, 38 arquivos / 72 testes)
- `npm run test:e2e` (Playwright, 4 suítes incluindo `360x800`, `768x1024`, `1366x768` e fluxo offline zero-rede)
- `npm run pokemon:assets:validate` / `pokemon:assets:report`
- **Lacuna explícita:** `npm run test:coverage` bloqueado por ausência de `@vitest/coverage-v8` / `@vitest/coverage-istanbul` no ambiente offline.
