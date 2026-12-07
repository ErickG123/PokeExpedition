# SPEC-ADV-02 — Spawn, Ecossistema e Encontros

- **Fase:** `ADV-02`
- **Bloco:** A — Consolidação e Gameplay Fundamental
- **Dependências:** `ADV-01`
- **Status:** Em Implementação

---

## 1. Objetivo

Transformar o sistema de spawn selvagem (`encounter-spawner.ts`) em um ecossistema determinístico orientado a bioma, terreno, proximidade de água, raridade, grupos e ciclo de respawn/despawn controlado, integrado ao loop real de `/play`.

## 2. Requisitos Funcionais

1. **Tabelas Ecológicas por Bioma:**
   - Cada bioma (`forest`, `cave`, `coast`) define entradas com `dexId`, `minLevel`, `maxLevel`, `weight`, `rarity` (`common` | `uncommon` | `rare`), `preferredTerrain` (`any` | `near_water` | `high_ground` | `clearing`) e `groupSize` opcional.
   - Todas as espécies referenciadas pertencem ao catálogo real importado (`public/game-data/pokemon/target-catalog.manifest.json`).
2. **Áreas Seguras:**
   - Nenhum Pokémon selvagem nasce dentro de `minPlayerDistance` do jogador ou `minPoiDistance` de qualquer POI do mapa (ex.: Portal da Guilda, Acampamento, Fonte).
3. **Grupos e Raros:**
   - Entradas com `groupSize` podem gerar companheiros em tiles caminháveis adjacentes, respeitando áreas seguras e o limite `maxActiveWild`.
   - Entradas `rare` preservam `rarity: 'rare'` no `WildActorState` para feedback visual/HUD e encontros especiais.
4. **Respawn e Despawn Controlado:**
   - Atores derrotados (`state === 'dead'`) acumulam `deadTicks` e sofrem despawn automático após `despawnCooldownTicks`.
   - Quando a população ativa cai abaixo de `maxActiveWild`, `stepWildEcosystemRespawn` repõe atores de forma determinística a cada `respawnCooldownTicks`, mantendo o limite máximo e as áreas seguras.

## 3. Critérios de Aceitação

- Spawn inicial e respawn determinísticos para mesma `seed` e `biomeId`.
- Zero spawns sobre água, tiles bloqueados ou dentro de zonas seguras de POIs/jogador.
- Testes unitários cobrindo grupos, raros, proximidade de água e respawn/despawn.
- `/play` remove entidades despawnadas e registra novos spawns no `SimulationEngine`.
