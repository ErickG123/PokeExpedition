# Especificação da Fase 14 — Entidades Selvagens, IA e Equipe

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0002, ADR-0007, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Implementar o sistema determinístico de encontros selvagens por bioma, máquina de estados de IA (`idle`, `wander`, `aggro`, `chase`, `retreat`, `return`, `dead`) com orçamento e _stagger_ de pathfinding A\*, gerenciamento de equipe de até 3 Pokémon (líder + 2 seguidores com slots, troca de líder e recuperação de seguidor preso) e a arena dev **AI & Party Arena** (`/dev-tools/ai-arena`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                   |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F14-REQ-01 | `BiomeEncounterTable` e `spawnWildEntitiesForWorld` com RNG determinístico, distância mínima do jogador/POIs, limite de ativos e sem spawn em colisores.    |
| F14-REQ-02 | Máquina de estados de IA (`idle`, `wander`, `aggro`, `chase`, `retreat`, `return`, `dead`) com orçamento de A\* por tick e separação intenção vs movimento. |
| F14-REQ-03 | Equipe de até 3 membros (`PartyFormationState`): slots de seguidores, separação, troca de líder e recuperação explícita de seguidor preso.                  |
| F14-REQ-04 | **AI & Party Arena** (`/dev-tools/ai-arena`) com spawn controlado, troca de líder, pausa/step, visualização de path/state/aggro e contadores.               |
| F14-REQ-05 | Testes headless de spawn, perseguição, retorno, path bloqueado, formação e limites em Vitest e Playwright.                                                  |

## 3. Critérios de Aceite (Gate)

1. Encontros coerentes por bioma, nunca dentro de colisores; IA previsível por seed e com orçamento de A\* respeitado.
2. Equipe de 3 membros acompanha líder, troca líder e recupera seguidor preso.
3. `npm run validate` e `npm run test:e2e` passam integralmente.
