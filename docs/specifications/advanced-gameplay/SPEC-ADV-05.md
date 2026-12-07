# SPEC-ADV-05 — Sistema Avançado de Combate

- **Fase:** `ADV-05`
- **Bloco:** B — Combate, Captura e Progressão
- **Dependências:** Bloco A (`ADV-00`..`ADV-04`)
- **Status:** Em Implementação

---

## 1. Objetivo

Consolidar o sistema de combate em tempo real com suporte configurável a auto-ataque/auto-combate, críticos, evasão, projéteis, AoE com telegraph e ordem formal determinística de resolução.

## 2. Ordem Formal de Resolução (`stepCombatArena`)

1. Atualização de cooldowns (`cooldownTicks`) e janelas de invulnerabilidade (`invulnTicks`).
2. Geração de comandos de auto-combate (`auto_attack` / `auto_skills`) para atores do jogador prontos quando habilitado.
3. Processamento de comandos explícitos na ordem: `support` (cura) → `area` (telegraph) → `projectile` → `melee`.
4. Avanço e detonação de telegraphs AoE.
5. Avanço e colisão de projéteis.
6. Cálculo de acerto/evasão, crítico (`1.5x`), eficácia elemental e aplicação de dano.
7. Detecção de KO (`ko`) e resolução de desfecho (`victory` / `defeat`).

## 3. Critérios de Aceitação

- `computeCombatDamage` retorna `{ damage, effectiveness, isCrit, evaded }`.
- `stepCombatArena` emite eventos `'miss'` em esquivas e `isCrit: true` em críticos.
- `autoCombatMode` (`off` | `auto_attack` | `auto_skills`) integrado em `stepCombatArena` e no HUD de `/play`.
