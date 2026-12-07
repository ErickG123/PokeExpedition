# Especificação da Fase 18 — Base da Guilda e Expedição Ativa Mínima

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0002, ADR-0004, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Implementar o hub procedural da Guilda (com casa central, centro de recuperação, portal de expedições, baú e área de treinamento), o ciclo de vida completo de `ExpeditionSession` (`idle -> active -> victory/defeat/abandoned -> hub`), cura de equipe, desbloqueio progressivo dos biomas (`forest -> cave -> coast`), idempotência de recompensas por `rewardId` e a interface `/guild`.

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------- |
| F18-REQ-01 | Hub procedural fixo por seed com 5 estações (`guild-hall`, `healing-center`, `expedition-portal`, `chest`, `training-area`).  |
| F18-REQ-02 | `ExpeditionSession` com seleção de bioma desbloqueado/seed, vitória, derrota, abandono com confirmação e retorno ao hub.      |
| F18-REQ-03 | Aplicação idempotente de recompensas (`appliedRewardIds`) impedindo duplicação após reload ou repetição do mesmo `sessionId`. |
| F18-REQ-04 | Cura de equipe (`healPartyAtHub`), desbloqueio sequencial (`forest -> cave -> coast`) e histórico mínimo de expedições.       |
| F18-REQ-05 | **Guild Hub UI** (`/guild`) integrada com `SaveGameService`, testes unitários em Vitest e fluxo E2E em Playwright.            |

## 3. Critérios de Aceite (Gate)

1. Ciclo completo do hub até expedição (vitória/derrota/abandono) e retorno com desbloqueio progressivo de biomas e sem duplicar recompensas.
2. `npm run validate` e `npm run test:e2e` passam integralmente.
