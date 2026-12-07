# EXP-20 — Testing & Regression Report

**Status:** `PARCIAL (Cobertura Vitest bloqueada por dependência offline)` | **Data:** 2026-12-07

## Resultados Executados

- `npm run validate`: **passou** (`format:check`, `lint`, `typecheck`, `architecture:check` 142 arquivos / 0 violações, `ng test` **38 arquivos / 72 testes passando**, `ng build` Initial `300.10 kB`).
- `npm run test:e2e`: **4/4** testes Playwright passando (`58.8s`), validando `360x800`, `768x1024`, `1366x768`, zero erros de console e zero requisições externas.
- `npm run test:coverage`: **não executado** (`@vitest/coverage-v8` ausente em ambiente offline; registrado em `EXP-BL-06`).
