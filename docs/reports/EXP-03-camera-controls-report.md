# EXP-03 — Camera, Movement & Controls Report

**Status:** `CONCLUÍDA`  
**Prioridade:** P0  
**Data:** 2026-12-07

## 1. Alterações Implementadas

- **Engine de Input (`src/app/game-engine/input/input-mapper.ts`):**
  - `screenInputToWorldVector`, `resolveVirtualJoystickVector` (deadzone + normalização) e classe `InputController` com `clearAll()`.
- **Gameplay (`src/app/features/play/`):**
  - Integração de `InputController`, listeners `window:blur` e `document:visibilitychange`, limpeza de inputs em `togglePause()` e joystick virtual por Pointer Events (`touch-action: none`, safe-area insets).

## 2. Testes e Validações

- Testes unitários: `src/app/game-engine/input/input-mapper.spec.ts`, `camera-math.spec.ts`, `grid-collision.spec.ts`.
- Validação completa via `npm run validate`.

## 3. Próxima Fase

- **EXP-04 — Terrain Engine 2.0** (`docs/prompts/v020/EXP-04-terrain-engine.md`).
