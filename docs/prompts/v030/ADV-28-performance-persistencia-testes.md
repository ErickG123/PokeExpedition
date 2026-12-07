# ADV-28 — Performance, Persistência e Testes (`Checkpoint 06`)

- **Bloco:** F — Experiência Visual, Ferramentas e Qualidade (**Checkpoint 06**)
- **Dependências:** `ADV-27`

## Objetivo

Executar bateria rigorosa de benchmarks (`25`–`200` entidades), testes de migração/integridade do `SaveGameService` (IndexedDB), cobertura Vitest (`@vitest/coverage-v8` se disponível no ambiente) e expandir a suíte E2E Playwright para cobrir a jornada completa de ponta a ponta.

## Escopo Obrigatório

1. **Benchmarks & Memória:**
   - Validar frame time e ausência de vazamento de memória em cenários com `25`, `50`, `100` e `200` entidades no `PerformanceLab` / testes.
2. **Migrações e E2E Completo:**
   - Testar migração de saves legados (`v1` -> versão atual) sem perda de coleção/equipe/inventário.
   - Expandir `e2e/shell.spec.ts` (ou nova spec E2E) cobrindo Menu → Save → Starter → `/play` (combate/captura/formação) → `/guild` → `/collection` → offline.
3. **Checkpoint 06:**
   - Executar `npm run validate`, `npm run architecture:test` e `npm run test:e2e`, registrando métricas reais em `ADV-28-REPORT.md`.
