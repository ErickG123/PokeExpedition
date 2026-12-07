import { vec3 } from '../../domain';
import { WorldGrid } from '../../procedural';
import { isCircleWalkable, resolveGridMovementWithSliding } from '../navigation/grid-collision';
import {
  PartyFormationMode,
  PartyFormationState,
  PartySlotMember,
  PartyStepResult,
} from './ai-party.model';

const FOLLOWER_SPEED = 3.2;
const MAX_STUCK_TICKS = 20;

export function swapPartyLeader(
  party: PartyFormationState,
  newLeaderIndex: 0 | 1 | 2,
): PartyFormationState {
  if (newLeaderIndex >= party.members.length) {
    return party;
  }
  return {
    ...party,
    leaderIndex: newLeaderIndex,
  };
}

export function setPartyFormationMode(
  party: PartyFormationState,
  formationMode: PartyFormationMode,
): PartyFormationState {
  return {
    ...party,
    formationMode,
  };
}

function computeFormationSlotTarget(
  leaderX: number,
  leaderZ: number,
  leaderYawRadians: number,
  followerRank: number,
  mode: PartyFormationMode,
): { x: number; z: number } {
  const side = followerRank === 1 ? -1 : 1;

  switch (mode) {
    case 'line': {
      const angle = leaderYawRadians + Math.PI;
      const dist = 1.45 * followerRank;
      return {
        x: leaderX + Math.sin(angle) * dist,
        z: leaderZ + Math.cos(angle) * dist,
      };
    }
    case 'free': {
      const angle = leaderYawRadians + Math.PI + side * 1.05;
      const dist = 2.4;
      return {
        x: leaderX + Math.sin(angle) * dist,
        z: leaderZ + Math.cos(angle) * dist,
      };
    }
    case 'defensive': {
      const angle = leaderYawRadians + side * (Math.PI / 2);
      const dist = 1.25;
      return {
        x: leaderX + Math.sin(angle) * dist,
        z: leaderZ + Math.cos(angle) * dist,
      };
    }
    case 'triangle':
    default: {
      const angle = leaderYawRadians + Math.PI + side * 0.65;
      const dist = 1.65;
      return {
        x: leaderX + Math.sin(angle) * dist,
        z: leaderZ + Math.cos(angle) * dist,
      };
    }
  }
}

/**
 * Updates party follower positions toward formation slots behind/around the active leader,
 * applying grid sliding and recovering stuck followers explicitly.
 */
export function stepPartyFormation(
  party: PartyFormationState,
  leaderX: number,
  leaderZ: number,
  leaderYawRadians: number,
  grid: WorldGrid,
  dtSeconds: number,
  solidBlockedTiles?: ReadonlySet<number>,
): PartyStepResult {
  const leader = party.members[party.leaderIndex];
  if (!leader) {
    return { party, stuckRecoveriesThisTick: 0 };
  }

  const mode: PartyFormationMode = party.formationMode ?? 'triangle';
  let stuckRecoveriesThisTick = 0;
  let followerRank = 0;
  const updatedMembers: PartySlotMember[] = [];

  for (let i = 0; i < party.members.length; i++) {
    const member = party.members[i];
    if (i === party.leaderIndex) {
      updatedMembers.push({
        ...member,
        position: vec3(leaderX, member.position.y, leaderZ),
        stuckTicks: 0,
      });
      continue;
    }

    followerRank++;
    const target = computeFormationSlotTarget(
      leaderX,
      leaderZ,
      leaderYawRadians,
      followerRank,
      mode,
    );

    const dx = target.x - member.position.x;
    const dz = target.z - member.position.z;
    const dist = Math.hypot(dx, dz);

    if (dist <= 0.35) {
      updatedMembers.push({ ...member, stuckTicks: 0 });
      continue;
    }

    const vx = (dx / dist) * FOLLOWER_SPEED;
    const vz = (dz / dist) * FOLLOWER_SPEED;
    const moved = resolveGridMovementWithSliding(
      member.position.x,
      member.position.z,
      vx,
      vz,
      dtSeconds,
      0.3,
      grid,
      solidBlockedTiles,
    );

    const progress = Math.hypot(moved.x - member.position.x, moved.z - member.position.z);
    const nextStuck = progress < 0.01 && dist > 3.5 ? member.stuckTicks + 1 : 0;

    if (nextStuck >= MAX_STUCK_TICKS || dist > 9) {
      const safeX = isCircleWalkable(target.x, target.z, 0.3, grid, solidBlockedTiles)
        ? target.x
        : leaderX;
      const safeZ = isCircleWalkable(target.x, target.z, 0.3, grid, solidBlockedTiles)
        ? target.z
        : leaderZ;
      stuckRecoveriesThisTick++;
      updatedMembers.push({
        ...member,
        position: vec3(safeX, moved.y, safeZ),
        stuckTicks: 0,
      });
    } else {
      updatedMembers.push({
        ...member,
        position: vec3(moved.x, moved.y, moved.z),
        stuckTicks: nextStuck,
      });
    }
  }

  return {
    party: {
      ...party,
      members: updatedMembers,
    },
    stuckRecoveriesThisTick,
  };
}
