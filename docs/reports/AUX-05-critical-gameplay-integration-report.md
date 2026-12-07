# AUX-05 — Critical Gameplay Integration, Spawn, Combat, Collision & Water Report

## 1. Diagnóstico Inicial (Causas Comprovadas)

| Bug                                      | Causa Raiz Comprovada no Código                                                                                                                                                                                                                                                                          | Hipótese Descartada                                                                 |
| :--------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------- |
| **BUG-001** (Pokémon selvagens ausentes) | `PlayComponent.spawnForestObstacles` instanciava apenas `player-1`; `spawnWildEntitiesForWorld` e `stepWildAiActors` existiam apenas no `AiArenaComponent` e testes. `ThreeWorldRendererAdapter` renderizava `tag === 'creature'` como `DodecahedronGeometry` em vez de `PokemonSpriteBillboardAdapter`. | Falha de importação de sprites (30/30 espécies e 1168 sprites já estavam íntegros). |
| **BUG-002** (Sem ataques no gameplay)    | `PlayComponent` não resolvia `selectedMoves`, não possuía barra de habilidades, seleção de alvo nem integração com `computeCombatDamage`.                                                                                                                                                                | Ausência de dados de golpes (`moves.json` e `selectedMoves` já estavam importados). |
| **BUG-003** (Colisões inconsistentes)    | `PlayComponent` usava `isCircleWalkable` pós-step contra tiles inteiros `1x1` com `dt` fixo `0.016` (bloqueando um quadrado sob a copa da árvore e causando vibração/atravessamento) e descartava o retorno de `sampleTerrainHeight`.                                                                    | Erro de coordenada no `WorldComposer` (coordenadas eram consistentes).              |
| **BUG-004** (Água pulsando/crescendo)    | `ThreeWorldRendererAdapter.render()` animava `waterMesh.position.y = waterBaseY + sin(t) * 0.025` sobre terreno costeiro inclinado, fazendo a interseção da margem avançar e recuar horizontalmente.                                                                                                     | Alteração de `mesh.scale` (não havia alteração de `scale`).                         |

## 2. Correções Implementadas

- **Spawn & IA Selvagem (`BUG-001`):**
  - [play.component.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/features/play/play.component.ts): `spawnPlayerAndWildEntities` instancia os 6 Pokémon selvagens do bioma via `getEncounterTableForBiome` + `spawnWildEntitiesForWorld`, `attachWildSprites` vincula os sprites reais PMD, e `stepWildEntities` executa `stepWildAiActors` + `resolveEntityCircleMovement`.
  - [three-world-renderer.adapter.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/game-engine/rendering/three-world-renderer.adapter.ts): adicionados `wildSpriteAdapters`, `setWildSpriteForm`, `updateWildSpriteAnimations` e anel de seleção (`setSelectedTargetEntityId`).
- **Combate, Moveset & HUD (`BUG-002`):**
  - [moveset-resolver.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/game-engine/simulation/combat/moveset-resolver.ts): `resolveSpeciesMoveset` resolve até 4 golpes reais a partir de `selectedMoves` e `moves.json`, com migração segura para movesets vazios.
  - [play.component.html](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/features/play/play.component.html): adicionados barra de 4 golpes (`[1]`–`[4]` + `[Tab]` alvo), `hud-target-card` com HP ao vivo e `combat-feedback`.
- **Colisões Sub-stepped & Troncos (`BUG-003`):**
  - [grid-collision.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/game-engine/simulation/navigation/grid-collision.ts): `buildWorldCircleColliders` (tronco `r = 0.36`, permitindo passar sob a copa) e `resolveEntityCircleMovement` (sub-steps + deslizamento tangencial + `sampleTerrainHeight`).
  - [three-world-renderer.adapter.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/game-engine/rendering/three-world-renderer.adapter.ts): `rebuildColliderDebugRings` renderiza anéis de colisão física no modo `?debug=1` -> Grade Debug.
- **Água Estável (`BUG-004`):**
  - [three-world-renderer.adapter.ts](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/src/app/game-engine/rendering/three-world-renderer.adapter.ts): `waterMesh.position.y` fixo em `waterBaseY` com UV scroll contínuo na textura procedural (`RepeatWrapping`), preservando margens e dimensões horizontais.

## 3. Evidências Reais (`docs/reports/assets/aux-05/`)

- Spawn & Combat HUD: [01-spawn-wild-pokemon.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/01-spawn-wild-pokemon.png), [03-combat-hud.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/03-combat-hud.png)
- Seleção de Alvo & Execução de Golpe: [04-target-selection.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/04-target-selection.png), [05-attack-execution.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/05-attack-execution.png)
- Debug Colliders & Mobile: [07-tree-collision-debug.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/07-tree-collision-debug.png), [11-mobile-combat.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/11-mobile-combat.png), [12-gameplay-overview.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/12-gameplay-overview.png)
- Estabilidade da Água (`coast` t=0 vs t+1.2s): [09-coast-water-initial.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/09-coast-water-initial.png), [10-coast-water-after-10s.png](file:///C:/Users/erick.alves/Documents/GitHub/PokeExpedition/docs/reports/assets/aux-05/10-coast-water-after-10s.png)

## 4. Matriz Final e Status

| Problema    | Reproduzido | Causa Identificada | Corrigido | E2E Validado | Status                   |
| :---------- | :---------: | :----------------: | :-------: | :----------: | :----------------------- |
| **BUG-001** |     Sim     |        Sim         |    Sim    |     Sim      | **CORRIGIDO E VALIDADO** |
| **BUG-002** |     Sim     |        Sim         |    Sim    |     Sim      | **CORRIGIDO E VALIDADO** |
| **BUG-003** |     Sim     |        Sim         |    Sim    |     Sim      | **CORRIGIDO E VALIDADO** |
| **BUG-004** |     Sim     |        Sim         |    Sim    |     Sim      | **CORRIGIDO E VALIDADO** |

## 5. Validações Executadas

- `npm run validate`: **passou** (`40 test files / 75 tests`, `0` violações arquiteturais, `ng build` concluído).
- `npm run test:e2e`: **4/4** testes Playwright passando.
- `npm run test:coverage`: bloqueado por ausência de `@vitest/coverage-v8` no ambiente offline.
