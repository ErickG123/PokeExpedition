import { SeedValue, createDerivedRandomStream, vec3 } from '../../domain';
import { CoreBiomeKind, WorldDescriptor, WorldGrid } from '../../procedural';
import { gridToWorld } from '../navigation/grid-collision';
import {
  BiomeEncounterTable,
  EncounterEntry,
  EncounterTerrainPreference,
  WildActorState,
  WildEcosystemStepResult,
} from './ai-party.model';
import { resolveAiProfileForDex } from './wild-ai.system';

const DEFAULT_DESPAWN_COOLDOWN_TICKS = 90;

export const BIOME_ENCOUNTER_TABLES: Readonly<Record<string, BiomeEncounterTable>> = {
  forest: {
    biomeKind: 'forest',
    maxActiveWild: 8,
    minPlayerDistance: 6,
    minPoiDistance: 3,
    respawnCooldownTicks: 300,
    despawnCooldownTicks: DEFAULT_DESPAWN_COOLDOWN_TICKS,
    entries: [
      {
        dexId: 10,
        minLevel: 2,
        maxLevel: 4,
        weight: 28,
        rarity: 'common',
        preferredTerrain: 'any',
        groupSize: { min: 1, max: 2 },
      }, // Caterpie
      {
        dexId: 13,
        minLevel: 2,
        maxLevel: 4,
        weight: 24,
        rarity: 'common',
        preferredTerrain: 'any',
        groupSize: { min: 1, max: 2 },
      }, // Weedle
      {
        dexId: 16,
        minLevel: 3,
        maxLevel: 5,
        weight: 22,
        rarity: 'common',
        preferredTerrain: 'clearing',
      }, // Pidgey
      {
        dexId: 43,
        minLevel: 3,
        maxLevel: 5,
        weight: 16,
        rarity: 'common',
        preferredTerrain: 'near_water',
      }, // Oddish
      {
        dexId: 11,
        minLevel: 4,
        maxLevel: 6,
        weight: 6,
        rarity: 'uncommon',
        preferredTerrain: 'any',
      }, // Metapod
      {
        dexId: 25,
        minLevel: 4,
        maxLevel: 6,
        weight: 3,
        rarity: 'rare',
        preferredTerrain: 'clearing',
      }, // Pikachu
      {
        dexId: 12,
        minLevel: 6,
        maxLevel: 8,
        weight: 1,
        rarity: 'rare',
        preferredTerrain: 'clearing',
      }, // Butterfree
    ],
  },
  cave: {
    biomeKind: 'cave',
    maxActiveWild: 8,
    minPlayerDistance: 6,
    minPoiDistance: 3,
    respawnCooldownTicks: 300,
    despawnCooldownTicks: DEFAULT_DESPAWN_COOLDOWN_TICKS,
    entries: [
      {
        dexId: 41,
        minLevel: 4,
        maxLevel: 7,
        weight: 36,
        rarity: 'common',
        preferredTerrain: 'any',
        groupSize: { min: 1, max: 3 },
      }, // Zubat
      {
        dexId: 74,
        minLevel: 5,
        maxLevel: 8,
        weight: 30,
        rarity: 'common',
        preferredTerrain: 'high_ground',
      }, // Geodude
      {
        dexId: 19,
        minLevel: 4,
        maxLevel: 6,
        weight: 22,
        rarity: 'common',
        preferredTerrain: 'clearing',
        groupSize: { min: 1, max: 2 },
      }, // Rattata
      {
        dexId: 42,
        minLevel: 7,
        maxLevel: 9,
        weight: 7,
        rarity: 'uncommon',
        preferredTerrain: 'any',
      }, // Golbat
      {
        dexId: 75,
        minLevel: 8,
        maxLevel: 10,
        weight: 5,
        rarity: 'rare',
        preferredTerrain: 'high_ground',
      }, // Graveler
    ],
  },
  coast: {
    biomeKind: 'coast',
    maxActiveWild: 8,
    minPlayerDistance: 6,
    minPoiDistance: 3,
    respawnCooldownTicks: 300,
    despawnCooldownTicks: DEFAULT_DESPAWN_COOLDOWN_TICKS,
    entries: [
      {
        dexId: 16,
        minLevel: 4,
        maxLevel: 7,
        weight: 30,
        rarity: 'common',
        preferredTerrain: 'clearing',
      }, // Pidgey
      {
        dexId: 19,
        minLevel: 4,
        maxLevel: 7,
        weight: 26,
        rarity: 'common',
        preferredTerrain: 'any',
        groupSize: { min: 1, max: 2 },
      }, // Rattata
      {
        dexId: 43,
        minLevel: 5,
        maxLevel: 7,
        weight: 20,
        rarity: 'common',
        preferredTerrain: 'near_water',
      }, // Oddish
      {
        dexId: 17,
        minLevel: 6,
        maxLevel: 8,
        weight: 10,
        rarity: 'uncommon',
        preferredTerrain: 'clearing',
      }, // Pidgeotto
      {
        dexId: 25,
        minLevel: 6,
        maxLevel: 8,
        weight: 8,
        rarity: 'rare',
        preferredTerrain: 'any',
      }, // Pikachu
      {
        dexId: 7,
        minLevel: 5,
        maxLevel: 8,
        weight: 6,
        rarity: 'rare',
        preferredTerrain: 'near_water',
      }, // Squirtle
    ],
  },
};

export function getEncounterTableForBiome(kind: CoreBiomeKind): BiomeEncounterTable {
  return BIOME_ENCOUNTER_TABLES[kind] ?? BIOME_ENCOUNTER_TABLES['forest'];
}

export function classifyTileEcology(
  tileX: number,
  tileZ: number,
  grid: WorldGrid,
): EncounterTerrainPreference {
  const centerIdx = tileZ * grid.width + tileX;
  const center = grid.tiles[centerIdx];
  if (!center) return 'any';

  for (let dz = -2; dz <= 2; dz++) {
    for (let dx = -2; dx <= 2; dx++) {
      const nx = tileX + dx;
      const nz = tileZ + dz;
      if (nx < 0 || nz < 0 || nx >= grid.width || nz >= grid.height) continue;
      if (grid.tiles[nz * grid.width + nx]?.water) {
        return 'near_water';
      }
    }
  }

  if (center.height >= 0.35) {
    return 'high_ground';
  }
  return 'clearing';
}

function isTileWalkableAndSafe(
  tileX: number,
  tileZ: number,
  world: WorldDescriptor,
  table: BiomeEncounterTable,
  playerX: number,
  playerZ: number,
  solidBlockedTiles?: ReadonlySet<number>,
): { walkable: boolean; worldX: number; worldZ: number; height: number } {
  if (tileX < 0 || tileZ < 0 || tileX >= world.grid.width || tileZ >= world.grid.height) {
    return { walkable: false, worldX: 0, worldZ: 0, height: 0 };
  }
  const idx = tileZ * world.grid.width + tileX;
  const tile = world.grid.tiles[idx];
  if (!tile || !tile.walkable || tile.water || solidBlockedTiles?.has(idx)) {
    return { walkable: false, worldX: 0, worldZ: 0, height: 0 };
  }

  const pos = gridToWorld(tileX, tileZ, world.grid);
  if (Math.hypot(pos.x - playerX, pos.z - playerZ) < table.minPlayerDistance) {
    return { walkable: false, worldX: pos.x, worldZ: pos.z, height: tile.height };
  }
  const tooCloseToPoi = world.pois.some(
    (poi) => Math.hypot(pos.x - poi.position.x, pos.z - poi.position.z) < table.minPoiDistance,
  );
  if (tooCloseToPoi) {
    return { walkable: false, worldX: pos.x, worldZ: pos.z, height: tile.height };
  }

  return { walkable: true, worldX: pos.x, worldZ: pos.z, height: tile.height };
}

function pickEncounterEntry(
  table: BiomeEncounterTable,
  ecology: EncounterTerrainPreference,
  rng: ReturnType<typeof createDerivedRandomStream>,
): EncounterEntry {
  const preferred = table.entries.filter(
    (entry) =>
      !entry.preferredTerrain ||
      entry.preferredTerrain === 'any' ||
      entry.preferredTerrain === ecology,
  );
  const pool = preferred.length > 0 ? preferred : table.entries;
  const weighted = pool.map((entry) => ({
    entry,
    effectiveWeight:
      entry.preferredTerrain && entry.preferredTerrain === ecology
        ? entry.weight * 1.75
        : entry.weight,
  }));
  const totalWeight = weighted.reduce((sum, item) => sum + item.effectiveWeight, 0);

  let roll = rng.nextFloat() * totalWeight;
  let chosen = pool[0];
  for (const item of weighted) {
    roll -= item.effectiveWeight;
    if (roll <= 0) {
      chosen = item.entry;
      break;
    }
  }
  return chosen;
}

function buildWildActor(
  id: string,
  entry: EncounterEntry,
  worldX: number,
  worldY: number,
  worldZ: number,
  staggerIndex: number,
  rng: ReturnType<typeof createDerivedRandomStream>,
  spawnGroupId?: string,
): WildActorState {
  const level = rng.nextInt(entry.minLevel, entry.maxLevel + 1);
  const maxHp = 24 + level * 5;
  const worldPos = vec3(worldX, worldY, worldZ);

  return {
    id,
    dexId: entry.dexId,
    level,
    hp: maxHp,
    maxHp,
    position: worldPos,
    homePosition: worldPos,
    state: 'idle',
    aggroRadius: entry.rarity === 'rare' ? 7.5 : 6.5,
    leashRadius: 12,
    repathCooldownTicks: staggerIndex * 3,
    cachedPath: [],
    desiredVelocityX: 0,
    desiredVelocityZ: 0,
    rarity: entry.rarity ?? 'common',
    spawnGroupId,
    deadTicks: 0,
    profile: resolveAiProfileForDex(entry.dexId),
    patrolPhaseTicks: staggerIndex * 17,
  };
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
  const actors: WildActorState[] = [];
  const occupiedTiles = new Set<number>();

  for (let i = 0; i < world.enemySpawns.length && actors.length < table.maxActiveWild; i++) {
    const pt = world.enemySpawns[i];
    const primaryIdx = pt.tileZ * world.grid.width + pt.tileX;
    if (occupiedTiles.has(primaryIdx)) {
      continue;
    }
    const primary = isTileWalkableAndSafe(
      pt.tileX,
      pt.tileZ,
      world,
      table,
      playerX,
      playerZ,
      solidBlockedTiles,
    );
    if (!primary.walkable) {
      continue;
    }

    const ecology = classifyTileEcology(pt.tileX, pt.tileZ, world.grid);
    const chosen = pickEncounterEntry(table, ecology, rng);
    const groupCount = chosen.groupSize
      ? rng.nextInt(chosen.groupSize.min, chosen.groupSize.max + 1)
      : 1;
    const groupId = groupCount > 1 ? `group-${i + 1}` : undefined;

    occupiedTiles.add(primaryIdx);
    actors.push(
      buildWildActor(
        `wild-${actors.length + 1}`,
        chosen,
        primary.worldX,
        primary.height,
        primary.worldZ,
        actors.length,
        rng,
        groupId,
      ),
    );

    if (groupCount > 1 && actors.length < table.maxActiveWild) {
      const neighborOffsets: readonly [number, number][] = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ];
      let spawnedMembers = 1;
      for (const [dx, dz] of neighborOffsets) {
        if (spawnedMembers >= groupCount || actors.length >= table.maxActiveWild) break;
        const nx = pt.tileX + dx;
        const nz = pt.tileZ + dz;
        const nIdx = nz * world.grid.width + nx;
        if (occupiedTiles.has(nIdx)) continue;
        const neighbor = isTileWalkableAndSafe(
          nx,
          nz,
          world,
          table,
          playerX,
          playerZ,
          solidBlockedTiles,
        );
        if (!neighbor.walkable) continue;
        occupiedTiles.add(nIdx);
        actors.push(
          buildWildActor(
            `wild-${actors.length + 1}`,
            chosen,
            neighbor.worldX,
            neighbor.height,
            neighbor.worldZ,
            actors.length,
            rng,
            groupId,
          ),
        );
        spawnedMembers++;
      }
    }
  }

  return actors;
}

export function stepWildEcosystemRespawn(
  actors: readonly WildActorState[],
  world: WorldDescriptor,
  table: BiomeEncounterTable,
  seed: SeedValue,
  tick: number,
  playerX: number,
  playerZ: number,
  solidBlockedTiles?: ReadonlySet<number>,
): WildEcosystemStepResult {
  const despawnCooldown = table.despawnCooldownTicks ?? DEFAULT_DESPAWN_COOLDOWN_TICKS;
  const remaining: WildActorState[] = [];
  const despawnedIds: string[] = [];

  for (const actor of actors) {
    if (actor.state === 'dead') {
      const nextDeadTicks = (actor.deadTicks ?? 0) + 1;
      if (nextDeadTicks >= despawnCooldown) {
        despawnedIds.push(actor.id);
      } else {
        remaining.push({ ...actor, deadTicks: nextDeadTicks });
      }
    } else {
      remaining.push(actor);
    }
  }

  const aliveCount = remaining.filter((a) => a.state !== 'dead').length;
  const spawnedActors: WildActorState[] = [];

  if (
    aliveCount < table.maxActiveWild &&
    tick > 0 &&
    tick % Math.max(1, table.respawnCooldownTicks) === 0 &&
    world.enemySpawns.length > 0
  ) {
    const rng = createDerivedRandomStream(seed, 'wild-respawn', world.biomeId, tick);
    const startIdx = rng.nextInt(0, world.enemySpawns.length);

    for (let offset = 0; offset < world.enemySpawns.length; offset++) {
      const pt = world.enemySpawns[(startIdx + offset) % world.enemySpawns.length];
      const check = isTileWalkableAndSafe(
        pt.tileX,
        pt.tileZ,
        world,
        table,
        playerX,
        playerZ,
        solidBlockedTiles,
      );
      if (!check.walkable) continue;

      const tooCloseToExisting = remaining.some(
        (existing) =>
          existing.state !== 'dead' &&
          Math.hypot(existing.position.x - check.worldX, existing.position.z - check.worldZ) < 1.5,
      );
      if (tooCloseToExisting) continue;

      const ecology = classifyTileEcology(pt.tileX, pt.tileZ, world.grid);
      const chosen = pickEncounterEntry(table, ecology, rng);
      const spawned = buildWildActor(
        `wild-respawn-${tick}-${spawnedActors.length + 1}`,
        chosen,
        check.worldX,
        check.height,
        check.worldZ,
        remaining.length,
        rng,
      );
      remaining.push(spawned);
      spawnedActors.push(spawned);
      break;
    }
  }

  return {
    actors: remaining,
    spawnedActors,
    despawnedIds,
  };
}
