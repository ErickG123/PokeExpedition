# Especificação da Fase 20 — Áudio Procedural, Efeitos e Polimento Visual

**Status:** Em implementação  
**Data:** 2026-12-07  
**ADRs Relacionados:** ADR-0001, ADR-0005, ADR-0008, ADR-0009, ADR-0010

## 1. Objetivo

Implementar síntese de áudio procedural 100% original via Web Audio API (sem arquivos externos, com desbloqueio após gesto do usuário e controle de mute/volumes), pool pré-alocado de partículas VFX (`dust`, `leaf`, `spark`, `water`, `hit-flash`) com suporte a `reducedMotion`, presets atmosféricos por bioma e controles persistentes de áudio/acessibilidade em Configurações (`/settings`).

## 2. Requisitos Numerados

| ID         | Requisito                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| F20-REQ-01 | `ProceduralAudioAdapter` via Web Audio API com síntese de `ui-click`, `footstep`, `attack`, `hit`, `capture` e `heal` após gesto.    |
| F20-REQ-02 | `ProceduralVfxPool` com capacidade fixa, reciclagem sem alocação contínua e supressão/redução quando `reducedMotion` estiver ativo.  |
| F20-REQ-03 | `BIOME_ATMOSPHERE_PRESETS` (neblina leve e iluminação) por bioma sem alterar colisão ou regras de spawn.                             |
| F20-REQ-04 | Preferências persistentes de `masterVolume`, `sfxVolume`, `ambientVolume`, `muted`, `reducedMotion` e `highContrast` em `/settings`. |

## 3. Critérios de Aceite (Gate)

1. Áudio desbloqueia após interação, VFX respeita `reducedMotion` e preferências persistem entre reloads.
2. `npm run validate` e `npm run test:e2e` passam integralmente.
