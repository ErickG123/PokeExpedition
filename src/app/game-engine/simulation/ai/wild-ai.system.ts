import { vec3 } from '../../domain';
import { WorldGrid, findPathAStar } from '../../procedural';
import {
  gridToWorld,
  resolveGridMovementWithSliding,
  worldToGrid,
} from '../navigation/grid-collision';
import { AiBehaviorState, AiStepResult, WildActorState } from './ai-party.model';

const WILD_SPEED = 2.4;

/**
 * Advances wild entity AI states with staggered A* pathfinding budget,
 * separating AI intent from grid-sliding movement resolution.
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

    const distToPlayer = Math.hypot(playerX - actor.position.x, playerZ - actor.position.z);
    const distFromHome = Math.hypot(
      actor.position.x - actor.homePosition.x,
      actor.position.z - actor.homePosition.z,
    );

    let nextState: AiBehaviorState = actor.state;
    let nextCooldown = Math.max(0, actor.repathCooldownTicks - 1);
    let nextPath = actor.cachedPath;

    if (actor.hp / actor.maxHp < 0.2 && distToPlayer < actor.aggroRadius) {
      nextState = 'retreat';
    } else if (distFromHome > actor.leashRadius) {
      nextState = 'return';
    } else if (distToPlayer <= actor.aggroRadius) {
      nextState = actor.state === 'idle' || actor.state === 'wander' ? 'aggro' : 'chase';
    } else if (actor.state === 'chase' || actor.state === 'aggro' || actor.state === 'retreat') {
      nextState = 'return';
    } else if (actor.state === 'return' && distFromHome < 0.8) {
      nextState = 'idle';
      nextPath = [];
    }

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
    } else if (nextState === 'retreat') {
      const dx = actor.position.x - playerX;
      const dz = actor.position.z - playerZ;
      const len = Math.hypot(dx, dz) || 1;
      vx = (dx / len) * WILD_SPEED;
      vz = (dz / len) * WILD_SPEED;
    } else if (nextState === 'return') {
      const dx = actor.homePosition.x - actor.position.x;
      const dz = actor.homePosition.z - actor.position.z;
      const len = Math.hypot(dx, dz) || 1;
      vx = (dx / len) * WILD_SPEED;
      vz = (dz / len) * WILD_SPEED;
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
    });
  }

  return {
    actors: nextActors,
    pathRequestsThisTick,
  };
}
