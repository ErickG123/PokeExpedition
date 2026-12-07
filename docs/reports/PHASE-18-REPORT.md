# Relatório da Fase 18 — Base da Guilda e Expedição Ativa Mínima

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                        | Evidência                                                                                 | Status    |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | --------- |
| F18-REQ-01 | Hub procedural fixo por seed com 5 estações (`guild-hall`, `healing-center`, `expedition-portal`, `chest`, `training-area`).     | `src/app/game-engine/domain/expedition/{expedition.model,guild-expedition}.ts`.           | Concluído |
| F18-REQ-02 | `ExpeditionSession` (`idle` -> `active` -> `victory`/`defeat`/`abandoned`), cura no hub e desbloqueio `forest -> cave -> coast`. | `guild-expedition.ts`, testado em `guild-expedition.spec.ts`.                             | Concluído |
| F18-REQ-03 | Aplicação idempotente de recompensas por `rewardId` impedindo duplicação após replay/reload.                                     | `completeExpeditionSession` em `guild-expedition.ts`, `guild-expedition.spec.ts`.         | Concluído |
| F18-REQ-04 | **Guild Hub UI** (`/guild`) com mapa do hub, cura, seleção de bioma/seed, vitória/derrota/abandono e histórico.                  | `src/app/features/guild-hub/guild-hub.component.{ts,html,scss}`, validado via Playwright. | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-18/guild-hub-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`30` arquivos / `61` testes aprovados no Vitest).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768` e `/guild` iniciando expedição em `forest`, vencendo e desbloqueando `cave`).
