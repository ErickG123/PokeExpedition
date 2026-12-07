# SPEC-EXP-18 — Developer Tools 2.0

- **EXP-18-R01..R09:** Laboratórios lazy-loaded em `/dev-tools/*` (`design-system`, `texture-lab`, `asset-generator`, `sprite-lab`, `biome-editor`, `world-generator`, `performance-lab`, `catalog-inspector`, `ai-arena`, `battle-sandbox`, `visual-lab`) compartilhando factories reais da `game-engine/`.
- **Melhorias aplicadas:** `VisualLabComponent` localizado (`telemetryLabel`, `resetBtn`) e sincronizado via `WorldSessionService` (`?seed=&biome=`); `WorldGeneratorComponent` sincronizado via `computed` sem JSON obsoleto e com sessões de teste isoladas sem alterar saves.
