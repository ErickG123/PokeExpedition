# Especificação da Fase 19 — Expedições Idle e Progresso Offline Inicial

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0002, ADR-0004, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Implementar o sistema determinístico de expedições _idle_ com reserva de equipe (impedindo uso simultâneo em expedição ativa e idle), 3 durações configuráveis (`30m`, `2h`, `8h`), resolução por _timestamps_ com relógio injetável, limite máximo de progresso offline (`8h`), proteção contra relógio regressivo, cancelamento e coleta idempotente por `rewardTransactionId`.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F19-REQ-01 | `IdleExpeditionSlot` com equipe reservada, bioma, seed, 3 durações (`short`/`medium`/`long`), `rewardTransactionId` e status `pending`/`completed`/`claimed`/`cancelled`. |
| F19-REQ-02 | `evaluateIdleProgress(state, nowMs)`: cálculo derivado de timestamps com teto offline de `8h` (`28800s`) e proteção contra relógio regressivo.                            |
| F19-REQ-03 | `claimIdleExpedition`: transação idempotente (`claimedTransactionIds`), liberação da equipe reservada e histórico.                                                        |
| F19-REQ-04 | Integração no `/guild` com UI de seleção, progresso derivado de timestamps, coleta, cancelamento e testes em Vitest + Playwright.                                         |

## 3. Critérios de Aceite (Gate)

1. Equipe reservada não pode ser usada simultaneamente; progresso offline respeita o teto de `8h` e coleta aplica recompensa uma única vez.
2. `npm run validate` e `npm run test:e2e` passam integralmente.
