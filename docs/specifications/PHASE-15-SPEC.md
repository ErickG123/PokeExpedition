# Especificação da Fase 15 — Combate Ativo Mínimo e Battle Sandbox

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0002, ADR-0007, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Implementar o núcleo determinístico de combate ativo em tempo real com 6 golpes curados (`melee`, `projectile`, `area`, `support`), tabela de eficácia elemental, fórmula de dano documentada e estável, _telegraphs_, projéteis, _cooldowns_, invulnerabilidade, prevenção de hit duplo e morte única, desbloqueio de saída após derrota de inimigos/mini-chefe e o **Battle Sandbox** (`/dev-tools/battle-sandbox`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                                                 |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F15-REQ-01 | 6 golpes curados (`tackle`, `ember`, `vine-whip`, `water-gun`, `shock-wave`, `synthesis`) e tabela de eficácia elemental em `type-effectiveness.ts`.      |
| F15-REQ-02 | Fórmula determinística de dano físico/especial (`computeCombatDamage`) com STAB, eficácia, clamp `>= 1` e arredondamento estável.                         |
| F15-REQ-03 | `stepCombatArena`: cooldowns, telegraphs, projéteis, hit único, morte única (`deathEventEmitted`), ordem determinística e desbloqueio da saída.           |
| F15-REQ-04 | **Battle Sandbox** (`/dev-tools/battle-sandbox`) com seleção de entidades/níveis/seed, step, reset, invulnerabilidade dev, barras de HP e log de eventos. |
| F15-REQ-05 | Testes determinísticos em Vitest (fórmula, tipos, cooldown, hit duplo, morte simultânea, alvo inválido, replay) e E2E Playwright.                         |

## 3. Critérios de Aceite (Gate)

1. Loop completo de ataque, dano, derrota de inimigos/mini-chefe, desbloqueio de saída, derrota e reset funcionando de forma determinística.
2. `npm run validate` e `npm run test:e2e` passam integralmente.
