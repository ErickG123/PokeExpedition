# Especificação da Fase 16 — Coleção, Experiência, Captura e Evolução Mínima

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0003, ADR-0007, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Separar instâncias treináveis (`PokemonInstance`) das definições imutáveis do catálogo (`PokemonSpeciesRecord`), implementar curva determinística de XP/nível, evolução por nível para linhas suportadas (rejeitando explicitamente evoluções por item/troca/amizade), captura auditável por RNG baseada em HP/raridade, Pokédex (vistos/recrutados) e equipe transacional de até 3 membros com interface dedicada (`/collection`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| F16-REQ-01 | `PokemonInstance` distinto de `PokemonSpeciesRecord` com `instanceId` determinístico, nível, XP, HP, atributos, forma e origem.                     |
| F16-REQ-02 | `awardXpAndCheckEvolution`: curva de XP multi-nível e evolução apenas para trigger `level-up` suportado (marcando itens/troca como não suportados). |
| F16-REQ-03 | `attemptCapture`: probabilidade explícita por HP/raridade com RNG auditável e proteção transacional de capacidade/duplicatas.                       |
| F16-REQ-04 | `CollectionState` e Pokédex (`seen`/`recruitedCount`) com equipe ativa de até 3 membros (`setActivePartyMember`).                                   |
| F16-REQ-05 | **Collection & Pokédex UI** (`/collection`) com filtros por tipo/nome, detalhes, seleção de equipe e simulação de XP/captura marcada como fixture.  |

## 3. Critérios de Aceite (Gate)

1. Jornada do inicial até captura, ganho de XP em múltiplos níveis e evolução suportada funciona offline; coleção e equipe mantêm consistência transacional.
2. `npm run validate` e `npm run test:e2e` passam integralmente.
