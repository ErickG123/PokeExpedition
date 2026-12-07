import { EntityRecord, vec3 } from '../../domain';
import { TickStepContext } from './simulation-context.model';

export function movementSystem(ctx: TickStepContext): void {
  const dt = ctx.world.clock.fixedDeltaSeconds;
  const { bounds } = ctx.world;
  const nextEntities: Record<string, EntityRecord> = { ...ctx.world.entities };

  for (const id of ctx.world.entityOrder) {
    const entity = nextEntities[id];
    if (!entity) {
      continue;
    }

    const { velocity, transform } = entity;
    if (velocity.x === 0 && velocity.y === 0 && velocity.z === 0) {
      continue;
    }

    const nextX = Math.max(
      bounds.minX,
      Math.min(bounds.maxX, transform.position.x + velocity.x * dt),
    );
    const nextY = transform.position.y + velocity.y * dt;
    const nextZ = Math.max(
      bounds.minY,
      Math.min(bounds.maxY, transform.position.z + velocity.z * dt),
    );

    const nextPosition = vec3(nextX, nextY, nextZ);
    const rotationYRadians =
      velocity.x !== 0 || velocity.z !== 0
        ? Math.atan2(velocity.x, velocity.z)
        : transform.rotationYRadians;

    nextEntities[id] = {
      ...entity,
      transform: {
        ...transform,
        position: nextPosition,
        rotationYRadians,
      },
    };

    ctx.events.push({
      type: 'entity-moved',
      tick: ctx.world.clock.tick,
      entityId: id,
      position: nextPosition,
    });
  }

  ctx.world = {
    ...ctx.world,
    entities: nextEntities,
  };
}
