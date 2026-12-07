import { Collider, EntityRecord, vec3 } from '../../domain';
import { TickStepContext } from './simulation-context.model';

function getApproxRadius(collider: Collider): number {
  if (collider.shape.kind === 'circle') {
    return collider.shape.radius;
  }
  return Math.max(collider.shape.halfExtents.x, collider.shape.halfExtents.y);
}

/** Resolves deterministic XZ circle/approx-radius separation in sorted EntityId order. */
export function collisionSystem(ctx: TickStepContext): void {
  const order = ctx.world.entityOrder;
  const nextEntities: Record<string, EntityRecord> = { ...ctx.world.entities };

  for (let i = 0; i < order.length; i++) {
    const idA = order[i];
    const entityA = nextEntities[idA];
    if (!entityA?.collider?.solid) {
      continue;
    }

    for (let j = i + 1; j < order.length; j++) {
      const idB = order[j];
      const entityB = nextEntities[idB];
      if (!entityB?.collider?.solid) {
        continue;
      }

      const dx = entityB.transform.position.x - entityA.transform.position.x;
      const dz = entityB.transform.position.z - entityA.transform.position.z;
      const minDist = getApproxRadius(entityA.collider) + getApproxRadius(entityB.collider);
      const distSq = dx * dx + dz * dz;

      if (distSq >= minDist * minDist) {
        continue;
      }

      ctx.events.push({
        type: 'collision-detected',
        tick: ctx.world.clock.tick,
        entityA: idA,
        entityB: idB,
      });

      const dist = Math.sqrt(distSq);
      const nx = dist > 0.0001 ? dx / dist : 1;
      const nz = dist > 0.0001 ? dz / dist : 0;
      const push = (minDist - dist) * 0.5;

      nextEntities[idA] = {
        ...entityA,
        transform: {
          ...entityA.transform,
          position: vec3(
            entityA.transform.position.x - nx * push,
            entityA.transform.position.y,
            entityA.transform.position.z - nz * push,
          ),
        },
      };

      nextEntities[idB] = {
        ...entityB,
        transform: {
          ...entityB.transform,
          position: vec3(
            entityB.transform.position.x + nx * push,
            entityB.transform.position.y,
            entityB.transform.position.z + nz * push,
          ),
        },
      };
    }
  }

  ctx.world = {
    ...ctx.world,
    entities: nextEntities,
  };
}
