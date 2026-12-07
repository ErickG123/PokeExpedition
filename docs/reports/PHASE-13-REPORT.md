# Relatório da Fase 13 — Personagens 2.5D, Controles e Colisão

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                            | Evidência                                                                                                      | Status    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- | --------- |
| F13-REQ-01 | Colisão circular contra `WorldGrid` e obstáculos sólidos com deslizamento por eixo, bloqueio de água/paredes e amostragem de altura. | `src/app/game-engine/simulation/navigation/grid-collision.{ts,model.ts}`, `grid-collision.spec.ts`.            | Concluído |
| F13-REQ-02 | Navegação _click-to-move_ via A\* com replanejamento automático ao encontrar bloqueios.                                              | `createClickToMovePlan`, `computeClickToMoveStep` em `grid-collision.ts`, testado em `grid-collision.spec.ts`. | Concluído |
| F13-REQ-03 | Mapeamento de input (`WASD`/setas) com normalização diagonal e proteção contra captura em inputs/modais.                             | `src/app/game-engine/input/{input-binding.model,input-mapper}.ts`.                                             | Concluído |
| F13-REQ-04 | Integração real no `/play` usando `composeWorld`, spawn seguro no POI inicial, click-to-move e sprite 2.5D ancorado no terreno.      | `src/app/features/play/play.component.ts`, validado via Playwright (`play-forest-starter-1366x768.png`).       | Concluído |

## 2. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`25` arquivos / `50` testes aprovados no Vitest; `play-component` em chunk lazy de `14.90 kB`).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium com movimentação WASD, zoom, debug grid e pausa no `/play`).
