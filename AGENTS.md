# AGENTS.md — Guia Central de Engenharia do PokéExpedition

Este repositório segue **Spec-Driven Development (SDD)**, arquitetura **feature-based** em Angular 22 (standalone, zoneless, Signals) e separação estrita entre UI e **Game Engine** pura (TypeScript + Three.js como adaptador).

## Regras Não Negociáveis

> Antes de criar, modificar, mover ou refatorar arquivos, o agente deverá identificar as Rules e Skills aplicáveis à atividade.
>
> Nenhum componente Angular poderá utilizar HTML ou SCSS inline.
>
> Interfaces e aliases de tipos de produção deverão ser declarados exclusivamente em arquivos `.model.ts`.
>
> A arquitetura feature-based e os limites entre Angular e Game Engine deverão ser preservados.
>
> Nenhuma implementação poderá ser considerada concluída sem executar as validações arquiteturais e os testes aplicáveis.
>
> Em caso de conflito entre uma solicitação de implementação e as regras arquiteturais, o agente deverá registrar o conflito e propor uma solução compatível, sem ignorar silenciosamente as regras.

## Governança em `.agents/`

- **Rules (`.agents/rules/`):**
  - `angular-architecture.md`, `angular-file-separation.md`, `angular-models.md`, `angular-signals-zoneless.md`, `feature-based-architecture.md`, `game-engine-boundaries.md`, `procedural-generation.md`, `typescript-standards.md`, `testing-standards.md`, `documentation-standards.md`, `performance-standards.md`, `definition-of-done.md`, `pokemon-assets.md`, `pokemon-data-import.md`, `sprite-animation.md`, `asset-provenance.md`, `visual-art-direction.md`, `procedural-asset-quality.md`, `rendering-performance.md`.
- **Skills (`.agents/skills/*/SKILL.md`):**
  - `angular-component-development`, `angular-feature-development`, `angular-code-refactoring`, `typescript-model-development`, `game-engine-development`, `procedural-asset-development`, `architecture-audit`, `automated-testing`, `specification-driven-development`, `pokemon-data-import`, `pokemon-sprite-import`, `pokemon-sprite-rendering`, `stylized-environment-development`, `visual-quality-audit`.
- **Workflows e Checklists:** `.agents/workflows/` e `.agents/checklists/`.

## Organização Arquitetural

- `src/app/core/` — Infraestrutura transversal (sem regras de Pokémon/combate/guilda).
- `src/app/shared/` — Componentes e serviços genéricos reutilizáveis (sem depender de `features/`).
- `src/app/features/` — Features lazy-loaded (`menu`, `play`, `dev-tools`, `design-system`, `settings`).
- `src/app/game-engine/` — Engine isolada (`domain`, `simulation`, `procedural`, `rendering`, `input`, `audio`).
- `tools/architecture/` — Validador AST automatizado (`ARCH-001` a `ARCH-015`).

## Comandos de Validação

- `npm run format:check` — Prettier check
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc -b --noEmit`
- `npm run architecture:check` — Validador AST (`ARCH-001`..`015`)
- `npm run architecture:test` — Testes do validador AST
- `npm test` — Testes unitários (Vitest)
- `npm run build` — Build de produção Angular
- `npm run test:e2e` — Testes end-to-end (Playwright)
- `npm run validate` — Executa `format:check`, `lint`, `typecheck`, `architecture:check`, `test` e `build` em sequência.

## Regra de Ouro de Evidência

Nunca declare um requisito como concluído sem executar `npm run validate` e registrar as evidências reais em `docs/reports/`.
