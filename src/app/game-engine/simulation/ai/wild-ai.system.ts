import { vec3 } from '../../domain';
import { WorldGrid, findPathAStar } from '../../procedural';
import {
  gridToWorld,
  resolveGridMovementWithSliding,
  worldToGrid,
} from '../navigation/grid-collision';
import { AiBehaviorProfile, AiBehaviorState, AiStepResult, WildActorState } from './ai-party.model';

const WILD_SPEED = 2.4;
const PATROL_SPEED = 1.15;
const FLEE_SPEED = 2.9;

const DEX_PROFILE_MAP: Readonly<Record<number, AiBehaviorProfile>> = {
  10: 'pacific', // Caterpie
  11: 'pacific', // Metapod
  12: 'protector', // Butterfree
  13: 'territorial', // Weedle
  14: 'pacific', // Kakuna
  15: 'aggressive', // Beedrill
  16: 'timid', // Pidgey
  17: 'territorial', // Pidgeotto
  19: 'timid', // Rattata
  20: 'aggressive', // Raticate
  25: 'protector', // Pikachu
  41: 'aggressive', // Zubat
  42: 'aggressive', // Golbat
  43: 'pacific', // Oddish
  74: 'territorial', // Geodude
  75: 'territorial', // Graveler
  7: 'protector', // Squirtle
};

export function resolveAiProfileForDex(dexId: number): AiBehaviorProfile {
  return DEX_PROFILE_MAP[dexId] ?? 'territorial';
}

function findGroupLeader(
  actor: WildActorState,
  allActors: readonly WildActorState[],
): WildActorState | undefined {
  if (!actor.spawnGroupId) return undefined;
  return allActors.find(
    (other) =>
      other.id !== actor.id &&
      other.spawnGroupId === actor.spawnGroupId &&
      other.state !== 'dead' &&
      other.hp > 0,
  );
}

function resolveNextAiState(
  actor: WildActorState,
  profile: AiBehaviorProfile,
  distToPlayer: number,
  distFromHome: number,
  groupLeader: WildActorState | undefined,
): AiBehaviorState {
  const hpRatio = actor.hp / Math.max(1, actor.maxHp);
  const inAggroRange = distToPlayer <= actor.aggroRadius;

  if (distFromHome > actor.leashRadius) {
    return 'return';
  }

  switch (profile) {
    case 'pacific':
      if (hpRatio < 1 && inAggroRange) return 'flee';
      return distFromHome > 1.8 ? 'return' : 'patrol';

    case 'timid':
      if (inAggroRange) return 'flee';
      if (actor.state === 'flee' && distFromHome > 1.2) return 'return';
      return 'patrol';

    case 'aggressive':
      if (hpRatio < 0.2 && inAggroRange) return 'retreat';
      if (inAggroRange) {
        return actor.state === 'idle' || actor.state === 'wander' || actor.state === 'patrol'
          ? 'aggro'
          : 'chase';
      }
      if (actor.state === 'chase' || actor.state === 'aggro' || actor.state === 'retreat') {
        return 'return';
      }
      return actor.state === 'return' && distFromHome < 0.8 ? 'patrol' : actor.state;

    case 'protector': {
      const leaderThreatened =
        groupLeader !== undefined &&
        (groupLeader.state === 'aggro' ||
          groupLeader.state === 'chase' ||
          groupLeader.hp < groupLeader.maxHp);
      if (hpRatio < 0.15 && inAggroRange) return 'retreat';
      if (inAggroRange || leaderThreatened) {
        return actor.state === 'idle' || actor.state === 'wander' || actor.state === 'patrol'
          ? 'aggro'
          : 'chase';
      }
      if (
        groupLeader &&
        Math.hypot(
          groupLeader.position.x - actor.position.x,
          groupLeader.position.z - actor.position.z,
        ) > 2.2
      ) {
        return 'follow_leader';
      }
      return actor.state === 'return' && distFromHome < 0.8 ? 'patrol' : 'patrol';
    }

    case 'territorial':
    default:
      if (hpRatio < 0.2 && inAggroRange) return 'retreat';
      if (inAggroRange) {
        return actor.state === 'idle' || actor.state === 'wander' || actor.state === 'patrol'
          ? 'aggro'
          : 'chase';
      }
      if (actor.state === 'chase' || actor.state === 'aggro' || actor.state === 'retreat') {
        return 'return';
      }
      if (actor.state === 'return' && distFromHome < 0.8) {
        return 'idle';
      }
      return actor.state;
  }
}

/**
 * Advances wild entity AI states with behavioral profiles, patrol/flee/follow states,
 * and staggered A* pathfinding budget, separating AI intent from grid-sliding movement.
 */
export function stepWildAiActors(
  actors: readonly WildActorState[],
  playerX: number,
  playerZ: number,
  grid: WorldGrid,
  dtSeconds: number,
  solidBlockedTiles?: ReadonlySet<number>,
  maxPathRequestsPerTick = 2,
): AiStepResult {
  let pathRequestsThisTick = 0;
  const nextActors: WildActorState[] = [];

  for (const actor of actors) {
    if (actor.hp <= 0 || actor.state === 'dead') {
      nextActors.push({
        ...actor,
        state: 'dead',
        desiredVelocityX: 0,
        desiredVelocityZ: 0,
      });
      continue;
    }

    const profile = actor.profile ?? 'territorial';
    const distToPlayer = Math.hypot(playerX - actor.position.x, playerZ - actor.position.z);
    const distFromHome = Math.hypot(
      actor.position.x - actor.homePosition.x,
      actor.position.z - actor.homePosition.z,
    );
    const groupLeader = findGroupLeader(actor, actors);

    const nextState = resolveNextAiState(actor, profile, distToPlayer, distFromHome, groupLeader);
    let nextCooldown = Math.max(0, actor.repathCooldownTicks - 1);
    let nextPath = nextState === 'idle' || nextState === 'patrol' ? [] : actor.cachedPath;
    const nextPatrolPhase = (actor.patrolPhaseTicks ?? 0) + 1;

    let vx = 0;
    let vz = 0;

    if (nextState === 'aggro' || nextState === 'chase') {
      if (nextCooldown === 0 && pathRequestsThisTick < maxPathRequestsPerTick) {
        pathRequestsThisTick++;
        nextCooldown = 12;
        const start = worldToGrid(actor.position.x, actor.position.z, grid);
        const goal = worldToGrid(playerX, playerZ, grid);
        nextPath = findPathAStar(grid, start, goal, solidBlockedTiles) ?? [];
      }

      if (nextPath.length > 1) {
        const wp = gridToWorld(nextPath[1].tileX, nextPath[1].tileZ, grid);
        const dx = wp.x - actor.position.x;
        const dz = wp.z - actor.position.z;
        const len = Math.hypot(dx, dz) || 1;
        vx = (dx / len) * WILD_SPEED;
        vz = (dz / len) * WILD_SPEED;
      } else {
        const dx = playerX - actor.position.x;
        const dz = playerZ - actor.position.z;
        const len = Math.hypot(dx, dz) || 1;
        vx = (dx / len) * WILD_SPEED;
        vz = (dz / len) * WILD_SPEED;
      }
    } else if (nextState === 'retreat' || nextState === 'flee') {
      const dx = actor.position.x - playerX;
      const dz = actor.position.z - playerZ;
      const len = Math.hypot(dx, dz) || 1;
      const speed = nextState === 'flee' ? FLEE_SPEED : WILD_SPEED;
      vx = (dx / len) * speed;
      vz = (dz / len) * speed;
    } else if (nextState === 'follow_leader' && groupLeader) {
      const dx = groupLeader.position.x - actor.position.x;
      const dz = groupLeader.position.z - actor.position.z;
      const len = Math.hypot(dx, dz) || 1;
      vx = (dx / len) * WILD_SPEED;
      vz = (dz / len) * WILD_SPEED;
    } else if (nextState === 'return') {
      const dx = actor.homePosition.x - actor.position.x;
      const dz = actor.homePosition.z - actor.position.z;
      const len = Math.hypot(dx, dz) || 1;
      vx = (dx / len) * WILD_SPEED;
      vz = (dz / len) * WILD_SPEED;
    } else if (nextState === 'patrol') {
      const angle = nextPatrolPhase * 0.045;
      const targetX = actor.homePosition.x + Math.cos(angle) * 1.4;
      const targetZ = actor.homePosition.z + Math.sin(angle) * 1.4;
      const dx = targetX - actor.position.x;
      const dz = targetZ - actor.position.z;
      const len = Math.hypot(dx, dz);
      if (len > 0.15) {
        vx = (dx / len) * PATROL_SPEED;
        vz = (dz / len) * PATROL_SPEED;
      }
    }

    const moved =
      vx !== 0 || vz !== 0
        ? resolveGridMovementWithSliding(
            actor.position.x,
            actor.position.z,
            vx,
            vz,
            dtSeconds,
            0.35,
            grid,
            solidBlockedTiles,
          )
        : {
            x: actor.position.x,
            z: actor.position.z,
            y: actor.position.y,
            blockedX: false,
            blockedZ: false,
          };

    nextActors.push({
      ...actor,
      state: nextState,
      position: vec3(moved.x, moved.y, moved.z),
      repathCooldownTicks: nextCooldown,
      cachedPath: nextPath,
      desiredVelocityX: vx,
      desiredVelocityZ: vz,
      patrolPhaseTicks: nextPatrolPhase,
    });
  }

  return {
    actors: nextActors,
    pathRequestsThisTick,
  };
}
