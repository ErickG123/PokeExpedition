import { SeedValue, createDerivedRandomStream, vec3 } from '../../domain';
import { CoreBiomeKind, WorldDescriptor } from '../../procedural';
import { gridToWorld } from '../navigation/grid-collision';
import { BiomeEncounterTable, WildActorState } from './ai-party.model';

export const BIOME_ENCOUNTER_TABLES: Readonly<Record<string, BiomeEncounterTable>> = {
  forest: {
    biomeKind: 'forest',
    maxActiveWild: 6,
    minPlayerDistance: 6,
    minPoiDistance: 3,
    respawnCooldownTicks: 300,
    entries: [
      { dexId: 10, minLevel: 2, maxLevel: 4, weight: 30 }, // Caterpie
      { dexId: 13, minLevel: 2, maxLevel: 4, weight: 25 }, // Weedle
      { dexId: 16, minLevel: 3, maxLevel: 5, weight: 25 }, // Pidgey
      { dexId: 43, minLevel: 3, maxLevel: 5, weight: 15 }, // Oddish
      { dexId: 25, minLevel: 4, maxLevel: 6, weight: 5 }, // Pikachu
    ],
  },
  cave: {
    biomeKind: 'cave',
    maxActiveWild: 6,
    minPlayerDistance: 6,
    minPoiDistance: 3,
    respawnCooldownTicks: 300,
    entries: [
      { dexId: 41, minLevel: 4, maxLevel: 7, weight: 40 }, // Zubat
      { dexId: 74, minLevel: 5, maxLevel: 8, weight: 35 }, // Geodude
      { dexId: 19, minLevel: 4, maxLevel: 6, weight: 25 }, // Rattata
    ],
  },
  coast: {
    biomeKind: 'coast',
    maxActiveWild: 6,
    minPlayerDistance: 6,
    minPoiDistance: 3,
    respawnCooldownTicks: 300,
    entries: [
      { dexId: 16, minLevel: 4, maxLevel: 7, weight: 35 }, // Pidgey
      { dexId: 19, minLevel: 4, maxLevel: 7, weight: 30 }, // Rattata
      { dexId: 43, minLevel: 5, maxLevel: 7, weight: 20 }, // Oddish
      { dexId: 25, minLevel: 6, maxLevel: 8, weight: 15 }, // Pikachu
    ],
  },
};

export function getEncounterTableForBiome(kind: CoreBiomeKind): BiomeEncounterTable {
  return BIOME_ENCOUNTER_TABLES[kind] ?? BIOME_ENCOUNTER_TABLES['forest'];
}

export function spawnWildEntitiesForWorld(
  world: WorldDescriptor,
  table: BiomeEncounterTable,
  seed: SeedValue,
  playerX: number,
  playerZ: number,
  solidBlockedTiles?: ReadonlySet<number>,
): readonly WildActorState[] {
  const rng = createDerivedRandomStream(seed, 'wild-encounter', world.biomeId, 1);
  const totalWeight = table.entries.reduce((sum, e) => sum + e.weight, 0);
  const actors: WildActorState[] = [];

  for (let i = 0; i < world.enemySpawns.length && actors.length < table.maxActiveWild; i++) {
    const pt = world.enemySpawns[i];
    const idx = pt.tileZ * world.grid.width + pt.tileX;
    const tile = world.grid.tiles[idx];
    if (!tile || !tile.walkable || tile.water || solidBlockedTiles?.has(idx)) {
      continue;
    }

    const pos = gridToWorld(pt.tileX, pt.tileZ, world.grid);
    if (Math.hypot(pos.x - playerX, pos.z - playerZ) < table.minPlayerDistance) {
      continue;
    }
    const tooCloseToPoi = world.pois.some(
      (poi) => Math.hypot(pos.x - poi.position.x, pos.z - poi.position.z) < table.minPoiDistance,
    );
    if (tooCloseToPoi) {
      continue;
    }

    let roll = rng.nextFloat() * totalWeight;
    let chosen = table.entries[0];
    for (const entry of table.entries) {
      roll -= entry.weight;
      if (roll <= 0) {
        chosen = entry;
        break;
      }
    }

    const level = rng.nextInt(chosen.minLevel, chosen.maxLevel + 1);
    const maxHp = 24 + level * 5;
    const worldPos = vec3(pos.x, tile.height, pos.z);

    actors.push({
      id: `wild-${i + 1}`,
      dexId: chosen.dexId,
      level,
      hp: maxHp,
      maxHp,
      position: worldPos,
      homePosition: worldPos,
      state: 'idle',
      aggroRadius: 6.5,
      leashRadius: 12,
      repathCooldownTicks: i * 3, // Stagger initial repath ticks
      cachedPath: [],
      desiredVelocityX: 0,
      desiredVelocityZ: 0,
    });
  }

  return actors;
}
