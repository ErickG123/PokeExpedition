# Relatório da Fase 14 — Entidades Selvagens, IA e Equipe

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                               | Evidência                                                                                      | Status    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | --------- |
| F14-REQ-01 | `BiomeEncounterTable` e `spawnWildEntitiesForWorld` determinísticos por bioma, respeitando distância mínima e bloqueios.                | `src/app/game-engine/simulation/ai/{ai-party.model,encounter-spawner}.ts`, `ai-party.spec.ts`. | Concluído |
| F14-REQ-02 | Máquina de estados de IA (`idle`/`wander`/`aggro`/`chase`/`retreat`/`return`/`dead`) com orçamento e _stagger_ de pathfinding A\*.      | `src/app/game-engine/simulation/ai/wild-ai.system.ts`, `ai-party.spec.ts`.                     | Concluído |
| F14-REQ-03 | Equipe de até 3 membros (`PartyFormationState`), troca de líder (`swapPartyLeader`) e recuperação explícita de seguidor preso.          | `src/app/game-engine/simulation/ai/party-formation.system.ts`, `ai-party.spec.ts`.             | Concluído |
| F14-REQ-04 | **AI & Party Arena** (`/dev-tools/ai-arena`) com spawn controlado, step/play/pause, troca de líder, visualização de aggro e contadores. | `src/app/features/ai-arena/ai-arena.component.{ts,html,scss}`, validado via Playwright.        | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-14/ai-arena-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`110` arquivos / `0` violações no AST validator; `26` arquivos / `53` testes aprovados no Vitest; `ai-arena-component` em chunk lazy de `8.18 kB`).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768` e AI Arena com step de ticks e troca de líder `#0 -> #1`).
