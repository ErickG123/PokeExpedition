import { vec3 } from '../../domain';
import { WorldGrid } from '../../procedural';
import { isCircleWalkable, resolveGridMovementWithSliding } from '../navigation/grid-collision';
import { PartyFormationState, PartySlotMember, PartyStepResult } from './ai-party.model';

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

/**
 * Updates party follower positions toward formation slots behind the active leader,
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
    const side = followerRank === 1 ? -1 : 1;
    const slotAngle = leaderYawRadians + Math.PI + side * 0.65;
    const slotDist = 1.65;
    const targetX = leaderX + Math.sin(slotAngle) * slotDist;
    const targetZ = leaderZ + Math.cos(slotAngle) * slotDist;

    const dx = targetX - member.position.x;
    const dz = targetZ - member.position.z;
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
      // Explicit recovery: snap to nearest walkable tile near leader
      const safeX = isCircleWalkable(targetX, targetZ, 0.3, grid, solidBlockedTiles)
        ? targetX
        : leaderX;
      const safeZ = isCircleWalkable(targetX, targetZ, 0.3, grid, solidBlockedTiles)
        ? targetZ
        : leaderZ;
      stuckRecoveriesThisTick++;
      updatedMembers.push({
        ...member,
        position: vec3(safeX, moved.y, safeZ),
        stuckTicks: 0,
      });
      continue;
    }

    updatedMembers.push({
      ...member,
      position: vec3(moved.x, moved.y, moved.z),
      stuckTicks: nextStuck,
    });
  }

  return {
    party: {
      ...party,
      members: updatedMembers,
    },
    stuckRecoveriesThisTick,
  };
}
