import { EntityRecord, EntityId, vec3 } from '../../domain';
import { TickStepContext } from './simulation-context.model';

function sortEntityIds(ids: readonly EntityId[]): readonly EntityId[] {
  return [...ids].sort((a, b) => a.localeCompare(b));
}

export function inputSystem(ctx: TickStepContext): void {
  const nextEntities: Record<string, EntityRecord> = { ...ctx.world.entities };
  let nextOrder = ctx.world.entityOrder;
  let orderChanged = false;

  for (const cmd of ctx.commands) {
    if (cmd.type === 'spawn-test-entity') {
      if (!nextEntities[cmd.entityId]) {
        nextOrder = [...nextOrder, cmd.entityId];
        orderChanged = true;
      }
      nextEntities[cmd.entityId] = {
        id: cmd.entityId,
        tag: cmd.tag,
        transform: {
          position: { ...cmd.position },
          rotationYRadians: 0,
          scale: vec3(1, 1, 1),
        },
        velocity: vec3(0, 0, 0),
        collider: cmd.collider,
      };
      ctx.events.push({
        type: 'entity-spawned',
        tick: ctx.world.clock.tick,
        entityId: cmd.entityId,
      });
      continue;
    }

    const target = nextEntities[cmd.entityId];
    if (!target) {
      continue;
    }

    if (cmd.type === 'move') {
      nextEntities[cmd.entityId] = {
        ...target,
        velocity: { ...cmd.velocity },
      };
    } else if (cmd.type === 'stop') {
      nextEntities[cmd.entityId] = {
        ...target,
        velocity: vec3(0, 0, 0),
      };
    }
  }

  ctx.world = {
    ...ctx.world,
    entities: nextEntities,
    entityOrder: orderChanged ? sortEntityIds(nextOrder) : nextOrder,
  };
}
