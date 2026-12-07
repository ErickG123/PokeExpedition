# Relatório da Fase 19 — Expedições Idle e Progresso Offline Inicial

**Status:** CONCLUÍDO  
**Data:** 2026-12-07

## 1. Matriz de Requisitos vs. Evidência

| ID         | Requisito                                                                                                                                | Evidência                                                                            | Status    |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | --------- |
| F19-REQ-01 | `IdleExpeditionSlot` com reserva de equipe, 3 durações (`30m`/`2h`/`8h`), `rewardTransactionId` e bloqueio de conflito ativo/idle.       | `src/app/game-engine/domain/idle/{idle-expedition.model,idle-expedition}.ts`.        | Concluído |
| F19-REQ-02 | `evaluateIdleProgress` derivado de timestamps com teto offline de `8h` (`28800s`) e proteção contra relógio regressivo (`clockWarning`). | `idle-expedition.ts`, testado em `idle-expedition.spec.ts`.                          | Concluído |
| F19-REQ-03 | Coleta idempotente (`claimIdleExpedition`) e cancelamento com liberação da equipe reservada (`cancelIdleExpedition`).                    | `idle-expedition.ts`, `idle-expedition.spec.ts`.                                     | Concluído |
| F19-REQ-04 | Painel de Expedições Idle integrado ao `/guild` com simulação de `+8h`, coleta única e histórico.                                        | `src/app/features/guild-hub/guild-hub.component.{ts,html}`, validado via Playwright. | Concluído |

## 2. Capturas de Tela Reais

- `docs/reports/assets/phase-19/idle-expedition-1366x768.png`

## 3. Comandos Executados e Resultados Reais

- `npm run validate` (`format:check`, `lint`, `typecheck`, `architecture:check`, `test`, `build`) — **Passou** (`31` arquivos / `63` testes aprovados no Vitest).
- `npm run test:e2e` (`playwright test`) — **Passou** (`4/4` testes em Chromium: zero overflow em `360×800`, `768×1024`, `1366×768` e `/guild` iniciando expedição idle, avançando `+8h` e coletando `+45g` -> `Gold: 225`).
