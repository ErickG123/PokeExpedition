# ADV-02 Report — Spawn, Ecossistema e Encontros

- **Fase:** `ADV-02`
- **Status:** `CONCLUÍDA`
- **Spec:** [`docs/specifications/advanced-gameplay/SPEC-ADV-02.md`](../specifications/advanced-gameplay/SPEC-ADV-02.md)

---

## 1. Alterações Realizadas

1. **Contratos Ecológicos ([`ai-party.model.ts`](../../src/app/game-engine/simulation/ai/ai-party.model.ts)):**
   - Adicionados `EncounterRarity`, `EncounterTerrainPreference`, `EncounterGroupSize` e `WildEcosystemStepResult`.
   - `EncounterEntry` enriquecido com `rarity`, `preferredTerrain` e `groupSize`.
   - `WildActorState` estendido com `rarity`, `spawnGroupId` e `deadTicks`.
2. **Spawner Ecológico e Ciclo de Respawn/Despawn ([`encounter-spawner.ts`](../../src/app/game-engine/simulation/ai/encounter-spawner.ts)):**
   - Tabelas `BIOME_ENCOUNTER_TABLES` (`forest`, `cave`, `coast`) expandidas usando apenas espécies do catálogo importado (`target-catalog.manifest.json`), incluindo raros (`Pikachu`, `Butterfree`, `Graveler`, `Squirtle`) e grupos (`Caterpie`, `Weedle`, `Zubat`, `Rattata`).
   - `classifyTileEcology` detecta proximidade de água (`near_water`), altitude (`high_ground`) e clareira (`clearing`).
   - `spawnWildEntitiesForWorld` aplica áreas seguras (`minPlayerDistance`, `minPoiDistance`), afinidade de terreno e spawn em grupo em tiles adjacentes válidos.
   - `stepWildEcosystemRespawn` gerencia despawn de derrotados (`deadTicks >= despawnCooldownTicks`) e respawn determinístico até `maxActiveWild`.
3. **Integração no Gameplay ([`play.component.ts`](../../src/app/features/play/play.component.ts)):**
   - `stepWildEntities` executa `stepWildEcosystemRespawn` por tick, removendo entidades despawnadas e registrando novos spawns no `SimulationEngine`.
4. **Testes Unitários ([`ai-party.spec.ts`](../../src/app/game-engine/simulation/ai/ai-party.spec.ts)):**
   - Novo teste validando áreas seguras contra todos os POIs, despawn controlado e respawn determinístico.

---

## 2. Evidências de Validação

- `npm run validate`: **PASS** (`41` arquivos de teste, `77` testes passando, ESLint, Prettier, `tsc -b --noEmit`, `architecture:check` com 0 violações e `ng build` concluído).
