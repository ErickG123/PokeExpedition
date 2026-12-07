# EXP-10 — Atmosphere & Environmental Effects Report

**Status:** `CONCLUÍDA`  
**Prioridade:** P1  
**Data:** 2026-12-07

## 1. Alterações Implementadas

- **Partículas Atmosféricas Pooled (`src/app/game-engine/rendering/three-world-renderer.adapter.ts`):**
  - Adicionado emissor `THREE.Points` com 48 partículas pré-alocadas (1 draw call), cores específicas por bioma, respeito a `qualityPreset === 'low'` e `setReducedMotion(boolean)`, e limpeza explícita no `dispose()`.
- **Visual Lab (`src/app/features/visual-lab/visual-lab.component.ts`):**
  - Adicionado `resetProfileToBiome()` para restaurar os parâmetros de `VisualArtProfile`.

## 2. Próxima Fase

- **EXP-11 — Guilda 2.5D explorável** (`docs/prompts/v020/EXP-11-guilda-3d.md`).
