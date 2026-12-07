import { SeedValue } from '../models/identifiers.model';
import { createDerivedRandomStream } from '../prng/mulberry32';
import { PokemonEvolutionChainRecord, PokemonSpeciesRecord } from '../models/pokemon-catalog.model';
import {
  CaptureAttemptResult,
  CaptureBallKind,
  CollectionState,
  MoveLearnResult,
  PokemonInstance,
  PokemonOrigin,
  TeamPreset,
  TeamPresetApplyResult,
  XpAwardResult,
} from './progression.model';

export function xpRequiredForLevel(level: number): number {
  const clamped = Math.max(1, Math.floor(level));
  return Math.floor(25 * clamped * clamped * 0.8);
}

function computeStatForLevel(baseStat: number, level: number, isHp: boolean): number {
  if (isHp) {
    return Math.floor((baseStat * 2 * level) / 100) + level + 10;
  }
  return Math.floor((baseStat * 2 * level) / 100) + 5;
}

export function createPokemonInstance(
  species: PokemonSpeciesRecord,
  level: number,
  origin: PokemonOrigin,
  seq: number,
  shiny = false,
  capturedAtTick = 0,
): PokemonInstance {
  const lvl = Math.max(1, Math.min(100, Math.floor(level)));
  const maxHp = computeStatForLevel(species.baseStats.hp, lvl, true);
  return {
    instanceId: `pkmn-${species.dexId}-${seq}`,
    dexId: species.dexId,
    speciesId: species.speciesId ?? species.dexId,
    name: species.name,
    types: species.types,
    level: lvl,
    xp: 0,
    xpToNextLevel: xpRequiredForLevel(lvl + 1),
    hp: maxHp,
    maxHp,
    attack: computeStatForLevel(species.baseStats.attack, lvl, false),
    defense: computeStatForLevel(species.baseStats.defense, lvl, false),
    specialAttack: computeStatForLevel(species.baseStats.specialAttack, lvl, false),
    specialDefense: computeStatForLevel(species.baseStats.specialDefense, lvl, false),
    speed: computeStatForLevel(species.baseStats.speed, lvl, false),
    shiny,
    formId: species.defaultFormId ?? species.slug,
    origin,
    capturedAtTick,
    moveIds: species.selectedMoves.slice(0, 4),
    friendship: 50,
  };
}

export function recalculatePokemonStats(
  instance: PokemonInstance,
  species: PokemonSpeciesRecord | undefined,
): PokemonInstance {
  if (!species) return instance;
  const maxHp = computeStatForLevel(species.baseStats.hp, instance.level, true);
  const hpDelta = Math.max(0, maxHp - instance.maxHp);
  return {
    ...instance,
    dexId: species.dexId,
    speciesId: species.speciesId ?? species.dexId,
    name: species.name,
    types: species.types,
    formId: species.defaultFormId ?? species.slug,
    maxHp,
    hp: Math.min(maxHp, instance.hp + hpDelta),
    attack: computeStatForLevel(species.baseStats.attack, instance.level, false),
    defense: computeStatForLevel(species.baseStats.defense, instance.level, false),
    specialAttack: computeStatForLevel(species.baseStats.specialAttack, instance.level, false),
    specialDefense: computeStatForLevel(species.baseStats.specialDefense, instance.level, false),
    speed: computeStatForLevel(species.baseStats.speed, instance.level, false),
  };
}

export function learnOrReplaceMove(
  instance: PokemonInstance,
  newMoveId: string,
  replaceIndex?: number,
): MoveLearnResult {
  const current = instance.moveIds ? [...instance.moveIds] : [];
  if (current.includes(newMoveId)) {
    return {
      updatedInstance: instance,
      learned: false,
      replacedMoveId: null,
      reason: 'Move already known.',
    };
  }
  if (current.length < 4) {
    return {
      updatedInstance: { ...instance, moveIds: [...current, newMoveId] },
      learned: true,
      replacedMoveId: null,
      reason: 'Move learned.',
    };
  }
  if (replaceIndex === undefined || replaceIndex < 0 || replaceIndex >= 4) {
    return {
      updatedInstance: instance,
      learned: false,
      replacedMoveId: null,
      reason: 'Moveset full; specify a slot (0-3) to replace.',
    };
  }
  const replacedMoveId = current[replaceIndex] ?? null;
  current[replaceIndex] = newMoveId;
  return {
    updatedInstance: { ...instance, moveIds: current },
    learned: true,
    replacedMoveId,
    reason: 'Move replaced.',
  };
}

export function evolveWithStone(
  instance: PokemonInstance,
  itemSlug: string,
  catalogSpecies: readonly PokemonSpeciesRecord[],
  evolutionChains: readonly PokemonEvolutionChainRecord[],
): XpAwardResult {
  const currentSpecies = catalogSpecies.find((s) => s.dexId === instance.dexId);
  if (!currentSpecies) {
    return {
      updatedInstance: instance,
      levelsGained: 0,
      evolvedFromDexId: null,
      evolvedToDexId: null,
      unsupportedEvolutionReason: 'Species not found.',
    };
  }
  const chain = evolutionChains.find((c) => c.chainId === currentSpecies.evolutionChainId);
  const link = chain?.links.find(
    (l) => l.fromDexId === currentSpecies.dexId && l.trigger === 'use-item' && l.item === itemSlug,
  );
  if (!link) {
    return {
      updatedInstance: instance,
      levelsGained: 0,
      evolvedFromDexId: null,
      evolvedToDexId: null,
      unsupportedEvolutionReason: `Item "${itemSlug}" cannot evolve ${currentSpecies.name}.`,
    };
  }
  const nextSpecies = catalogSpecies.find((s) => s.dexId === link.toDexId);
  if (!nextSpecies) {
    return {
      updatedInstance: instance,
      levelsGained: 0,
      evolvedFromDexId: null,
      evolvedToDexId: null,
      unsupportedEvolutionReason: `Target species #${link.toDexId} not in catalog.`,
    };
  }
  const evolved = recalculatePokemonStats(instance, nextSpecies);
  return {
    updatedInstance: evolved,
    levelsGained: 0,
    evolvedFromDexId: currentSpecies.dexId,
    evolvedToDexId: nextSpecies.dexId,
    unsupportedEvolutionReason: null,
  };
}

export function awardXpAndCheckEvolution(
  instance: PokemonInstance,
  xpAmount: number,
  catalogSpecies: readonly PokemonSpeciesRecord[],
  evolutionChains: readonly PokemonEvolutionChainRecord[],
): XpAwardResult {
  const gain = Math.max(0, Math.floor(xpAmount));
  let level = instance.level;
  let xp = instance.xp + gain;
  let levelsGained = 0;

  while (level < 100) {
    const req = xpRequiredForLevel(level + 1);
    if (xp < req) {
      break;
    }
    xp -= req;
    level++;
    levelsGained++;
  }

  let currentSpecies = catalogSpecies.find((s) => s.dexId === instance.dexId);
  let evolvedFromDexId: number | null = null;
  let evolvedToDexId: number | null = null;
  let unsupportedEvolutionReason: string | null = null;

  if (currentSpecies) {
    const chain = evolutionChains.find((c) => c.chainId === currentSpecies!.evolutionChainId);
    const link = chain?.links.find((l) => l.fromDexId === currentSpecies!.dexId);
    if (link) {
      if (link.trigger !== 'level-up' || link.minLevel === null) {
        unsupportedEvolutionReason = `Evolution trigger "${link.trigger}" is not supported in Phase 16 (level-up only).`;
      } else if (level >= link.minLevel) {
        const nextSpecies = catalogSpecies.find((s) => s.dexId === link.toDexId);
        if (nextSpecies) {
          evolvedFromDexId = currentSpecies.dexId;
          evolvedToDexId = nextSpecies.dexId;
          currentSpecies = nextSpecies;
        }
      }
    }
  }

  const maxHp = currentSpecies
    ? computeStatForLevel(currentSpecies.baseStats.hp, level, true)
    : instance.maxHp + levelsGained * 3;
  const hpDelta = Math.max(0, maxHp - instance.maxHp);

  const updatedInstance: PokemonInstance = {
    ...instance,
    dexId: currentSpecies?.dexId ?? instance.dexId,
    speciesId: currentSpecies?.speciesId ?? currentSpecies?.dexId ?? instance.speciesId,
    name: currentSpecies?.name ?? instance.name,
    types: currentSpecies?.types ?? instance.types,
    formId: currentSpecies?.defaultFormId ?? currentSpecies?.slug ?? instance.formId,
    level,
    xp,
    xpToNextLevel: xpRequiredForLevel(level + 1),
    maxHp,
    hp: Math.min(maxHp, instance.hp + hpDelta),
    attack: currentSpecies
      ? computeStatForLevel(currentSpecies.baseStats.attack, level, false)
      : instance.attack + levelsGained * 2,
    defense: currentSpecies
      ? computeStatForLevel(currentSpecies.baseStats.defense, level, false)
      : instance.defense + levelsGained * 2,
    specialAttack: currentSpecies
      ? computeStatForLevel(currentSpecies.baseStats.specialAttack, level, false)
      : instance.specialAttack + levelsGained * 2,
    specialDefense: currentSpecies
      ? computeStatForLevel(currentSpecies.baseStats.specialDefense, level, false)
      : instance.specialDefense + levelsGained * 2,
    speed: currentSpecies
      ? computeStatForLevel(currentSpecies.baseStats.speed, level, false)
      : instance.speed + levelsGained * 2,
  };

  return {
    updatedInstance,
    levelsGained,
    evolvedFromDexId,
    evolvedToDexId,
    unsupportedEvolutionReason,
  };
}

export function markPokedexSeen(
  collection: CollectionState,
  dexId: number,
  formId?: string,
  shiny = false,
): CollectionState {
  const existing = collection.pokedex[dexId];
  const prevForms = existing?.seenForms ?? [];
  const nextForms = formId && !prevForms.includes(formId) ? [...prevForms, formId] : prevForms;
  return {
    ...collection,
    pokedex: {
      ...collection.pokedex,
      [dexId]: {
        dexId,
        seen: true,
        recruitedCount: existing?.recruitedCount ?? 0,
        seenForms: nextForms,
        shinyUnlocked: Boolean(existing?.shinyUnlocked || shiny),
      },
    },
  };
}

const BALL_CAPTURE_MULTIPLIER: Readonly<Record<CaptureBallKind, number>> = {
  pokeball: 1.0,
  greatball: 1.5,
  ultraball: 2.0,
  masterball: 100,
};

export function attemptCapture(
  wildSpecies: PokemonSpeciesRecord,
  wildLevel: number,
  currentHp: number,
  maxHp: number,
  rarityFactor: number,
  collection: CollectionState,
  seed: SeedValue,
  tick: number,
  ballKind: CaptureBallKind = 'pokeball',
  statusBonus = 0,
): CaptureAttemptResult {
  const seenCollection = markPokedexSeen(
    collection,
    wildSpecies.dexId,
    wildSpecies.defaultFormId ?? wildSpecies.slug,
    false,
  );
  if (seenCollection.roster.length >= seenCollection.maxCapacity) {
    return {
      success: false,
      probability: 0,
      roll: 1,
      instance: null,
      updatedCollection: seenCollection,
      reason: 'Collection is at maximum capacity.',
      sentToStorage: false,
      ballUsed: ballKind,
    };
  }

  const missingRatio = Math.max(0, Math.min(1, 1 - currentHp / Math.max(1, maxHp)));
  const ballMultiplier = BALL_CAPTURE_MULTIPLIER[ballKind] ?? 1.0;
  const probability =
    ballKind === 'masterball'
      ? 1
      : Number(
          Math.max(
            0.08,
            Math.min(
              0.98,
              (0.2 + missingRatio * 0.65) * rarityFactor * ballMultiplier + statusBonus,
            ),
          ).toFixed(3),
        );
  const rng = createDerivedRandomStream(seed, 'capture', String(wildSpecies.dexId), tick);
  const roll = Number(rng.nextFloat().toFixed(4));

  if (roll > probability) {
    return {
      success: false,
      probability,
      roll,
      instance: null,
      updatedCollection: seenCollection,
      reason: 'Wild Pokémon broke free.',
      sentToStorage: false,
      ballUsed: ballKind,
    };
  }

  const seq = seenCollection.nextInstanceSeq;
  const instance = createPokemonInstance(wildSpecies, wildLevel, 'capture', seq, false, tick);
  const prevDex = seenCollection.pokedex[wildSpecies.dexId];
  const sentToStorage = seenCollection.activePartyIds.length >= 3;
  const nextPartyIds = !sentToStorage
    ? [...seenCollection.activePartyIds, instance.instanceId]
    : seenCollection.activePartyIds;

  return {
    success: true,
    probability,
    roll,
    instance,
    updatedCollection: {
      ...seenCollection,
      roster: [...seenCollection.roster, instance],
      activePartyIds: nextPartyIds,
      nextInstanceSeq: seq + 1,
      pokedex: {
        ...seenCollection.pokedex,
        [wildSpecies.dexId]: {
          dexId: wildSpecies.dexId,
          seen: true,
          recruitedCount: (prevDex?.recruitedCount ?? 0) + 1,
          seenForms: prevDex?.seenForms ?? [instance.formId],
          shinyUnlocked: Boolean(prevDex?.shinyUnlocked || instance.shiny),
        },
      },
    },
    reason: sentToStorage ? 'Captured and sent to storage!' : 'Captured!',
    sentToStorage,
    ballUsed: ballKind,
  };
}

export function togglePartyMembership(
  collection: CollectionState,
  instanceId: string,
  busyInstanceIds?: ReadonlySet<string>,
): CollectionState {
  const exists = collection.roster.some((r) => r.instanceId === instanceId);
  if (!exists) {
    return collection;
  }

  const inParty = collection.activePartyIds.includes(instanceId);
  if (inParty) {
    // Prevent leaving party completely empty (transactional guard)
    if (collection.activePartyIds.length <= 1) {
      return collection;
    }
    return {
      ...collection,
      activePartyIds: collection.activePartyIds.filter((id) => id !== instanceId),
    };
  }

  if (busyInstanceIds?.has(instanceId)) {
    return collection;
  }

  if (collection.activePartyIds.length >= 3) {
    return collection;
  }

  return {
    ...collection,
    activePartyIds: [...collection.activePartyIds, instanceId],
  };
}

export function saveTeamPreset(
  collection: CollectionState,
  presetId: string,
  name: string,
  memberInstanceIds: readonly string[],
): CollectionState {
  const validIds = memberInstanceIds
    .filter((id) => collection.roster.some((r) => r.instanceId === id))
    .slice(0, 3);
  if (validIds.length === 0) {
    return collection;
  }
  const existing = (collection.teamPresets ?? []).filter((p) => p.id !== presetId);
  const nextPreset: TeamPreset = {
    id: presetId,
    name: name.trim() || presetId,
    memberInstanceIds: validIds,
  };
  return {
    ...collection,
    teamPresets: [...existing, nextPreset],
  };
}

export function applyTeamPreset(
  collection: CollectionState,
  presetId: string,
  busyInstanceIds?: ReadonlySet<string>,
): TeamPresetApplyResult {
  const preset = (collection.teamPresets ?? []).find((p) => p.id === presetId);
  if (!preset) {
    return {
      updatedCollection: collection,
      applied: false,
      reason: 'Preset not found.',
    };
  }
  const validMembers = preset.memberInstanceIds.filter((id) =>
    collection.roster.some((r) => r.instanceId === id),
  );
  if (validMembers.length === 0) {
    return {
      updatedCollection: collection,
      applied: false,
      reason: 'Preset has no available roster members.',
    };
  }
  const busyMember = validMembers.find((id) => busyInstanceIds?.has(id));
  if (busyMember) {
    return {
      updatedCollection: collection,
      applied: false,
      reason: `Member "${busyMember}" is busy in another assignment.`,
    };
  }
  return {
    updatedCollection: {
      ...collection,
      activePartyIds: validMembers.slice(0, 3),
    },
    applied: true,
    reason: `Applied preset "${preset.name}".`,
  };
}
