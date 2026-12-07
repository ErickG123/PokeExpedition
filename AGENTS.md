# AGENTS.md — Guia de Engenharia do PokéExpedition

Este repositório segue **Spec-Driven Development (SDD)** e arquitetura limpa com separação estrita entre UI (Angular 22) e Engine de Simulação (TypeScript puro).

## Antes de qualquer implementação

1. Leia `README.md`, `docs/game-design/GDD.md`, `docs/TRACEABILITY-MATRIX.md` e os ADRs em `docs/adr/`.
2. Verifique `git status` e preserve alterações locais não solicitadas.
3. Atualize ou crie a especificação da fase em `docs/specifications/PHASE-XX-SPEC.md` **antes** de escrever código de produção.
4. Consulte as regras detalhadas em `.agents/`:
   - `.agents/architecture.md` — Camadas, dependências unidirecionais e critérios de revisão modular.
   - `.agents/frontend.md` — Regras de Angular 22 standalone, zoneless, Signals, templates/estilos externos e i18n.
   - `.agents/engine.md` — Regras de pureza, determinismo, PRNG e contratos `.model.ts`.
   - `.agents/testing-and-git.md` — Padrões de Vitest, Playwright, Conventional Commits e relatórios de fase.

## Comandos principais

- `npm run lint` — ESLint
- `npm run format:check` — Prettier check
- `npm run typecheck` — `tsc --noEmit`
- `npm test` — Testes unitários (Vitest)
- `npm run build` — Build de produção Angular
- `npm run test:e2e` — Testes end-to-end (Playwright)

## Regra de ouro de evidência

Nunca declare um requisito como concluído sem executar os comandos reais e registrar as evidências em `docs/reports/PHASE-XX-REPORT.md`.
