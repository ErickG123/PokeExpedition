# Relatório da Fase 15 — Combate Ativo Mínimo e Battle Sandbox

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                       | Evidência                                                                                           | Status    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------- |
| F15-REQ-01 | 6 golpes curados (`tackle`, `vine-whip`, `ember`, `water-gun`, `shock-wave`, `synthesis`) e tabela de eficácia elemental.       | `src/app/game-engine/simulation/combat/type-effectiveness.ts`.                                      | Concluído |
| F15-REQ-02 | Fórmula determinística (`computeCombatDamage`) com STAB, eficácia, clamp `>= 1` e arredondamento estável.                       | `src/app/game-engine/simulation/combat/combat-resolver.ts`, `combat.spec.ts`.                       | Concluído |
| F15-REQ-03 | `stepCombatArena`: cooldowns, telegraphs, projéteis sem hit duplo, KO único e desbloqueio da saída após derrotar mini-chefe.    | `combat-resolver.ts`, `combat.model.ts`, `combat.spec.ts`.                                          | Concluído |
| F15-REQ-04 | **Battle Sandbox** (`/dev-tools/battle-sandbox`) com seleção, invulnerabilidade dev, step/reset, barras de HP e log de eventos. | `src/app/features/battle-sandbox/battle-sandbox.component.{ts,html,scss}`, validado via Playwright. | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-15/battle-sandbox-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`27` arquivos / `55` testes aprovados no Vitest; `battle-sandbox-component` em chunk lazy de `8.79 kB`).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768` e Battle Sandbox disparando golpes e avançando ticks).
