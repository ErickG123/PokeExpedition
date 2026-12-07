# EXP-01 — World Snapshot Unification Report

**Status:** `CONCLUÍDA`  
**Prioridade:** P0  
**Data:** 2026-12-07

## 1. Diagnóstico Inicial e Correções

- **Bug de Coordenadas Descoberto (`EXP-01-R03`):** `ThreeWorldRendererAdapter.pickGroundPoint` chamava `camera-math.ts#worldToGrid`, que omitia o deslocamento de centro (`grid.width / 2`). Corrigido para utilizar `worldPositionToGrid(worldPoint.x, worldPoint.z, this.activeWorldDescriptor.grid)`.
- **Pipeline Unificada (`EXP-01-R02`, `EXP-01-R04`, `EXP-01-R05`, `EXP-01-R06`):**
  - Criado contrato `WorldSnapshot` (`src/app/game-engine/procedural/world/world-generator.model.ts`), fábrica `world-snapshot.ts` e API pura `world-coordinates.ts`.
  - Criado `WorldSessionService` (`src/app/core/services/world-session.service.ts`) com controle concorrente por `requestId`.
  - `WorldGeneratorComponent` ganhou botões **Preview 3D** (`/dev-tools/visual-lab?seed=...&biome=...`) e **Testar no Play** (`/play?seed=...&biome=...&preview=1`) sem sobrescrever saves.
  - `VisualLabComponent` e `PlayComponent` passaram a consumir `WorldSessionService` e query params `seed`/`biome`/`preview`.

## 2. Entregáveis

- [SPEC-EXP-01-world-snapshot.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/specifications/SPEC-EXP-01-world-snapshot.md)
- [ADR-world-snapshot.md](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/adr/ADR-world-snapshot.md)
- Testes unitários: `src/app/game-engine/procedural/world/world-snapshot.spec.ts`

## 3. Próxima Fase

- **EXP-02 — Sprites, pivôs e animações** (`docs/prompts/v020/EXP-02-sprites-ancoragem.md`).
