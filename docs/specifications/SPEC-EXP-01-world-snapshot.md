# SPEC-EXP-01 — Unificação do Mundo Procedural (`WorldSnapshot`)

## 1. Requisitos Rastreáveis

- **EXP-01-R01:** Inventariar produtores de mundo (`WorldComposer`, `WorldGenCoordinator`, `ThreeWorldRendererAdapter`, `VisualLabComponent`, `PlayComponent`).
- **EXP-01-R02:** Consolidar `WorldSnapshot` imutável e versionado (`snapshotVersion: "2.0.0"`, `generatorVersion`, `seed`, `biomeId`, `origin`, `tileSize`, `width`, `height`, `logicalHash`, `visualProfileHash`, `source`, `descriptor`).
- **EXP-01-R03:** API pura `world-coordinates.ts` (`gridTileToWorld`, `worldPositionToGrid`, `sampleGridHeight`, `sampleGridHeightAtTile`) com round-trip exato e amostragem segura em bordas; corrigir `ThreeWorldRendererAdapter.pickGroundPoint` para usar `worldPositionToGrid` quando um mundo estiver montado.
- **EXP-01-R04:** Renderer (`mountWorldSnapshot`) e simulação consomem o mesmo `WorldSnapshot`.
- **EXP-01-R05:** `WorldGeneratorComponent`, `VisualLabComponent` e `/play` compartilham `WorldSessionService`, com ações `Preview 3D` e `Testar no Play` sem sobrescrever saves IndexedDB.
- **EXP-01-R06:** Cancelamento lógico por `requestId` em `WorldSessionService.generateAsync` / `WorldGenCoordinator`.
- **EXP-01-R07:** Separação entre `logicalHash` e `visualProfileHash`.

## 2. Critérios de Aceite

- Gameplay e Dev Tools compartilham `WorldSnapshot` e `WorldSessionService`.
- Round-trip grid↔world validado em bordas (`0` e `width - 1`).
- Regressão zero em `npm run validate` e `npm run test:e2e`.
