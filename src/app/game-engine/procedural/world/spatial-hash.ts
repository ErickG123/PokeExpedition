import { SpatialItem } from './world-generator.model';

/** Simple deterministic 2D spatial hash for fast footprint & proximity queries. */
export class SpatialHash2D {
  private readonly buckets = new Map<string, SpatialItem[]>();

  constructor(private readonly cellSize = 4) {}

  insert(item: SpatialItem): void {
    const minCx = Math.floor((item.x - item.radius) / this.cellSize);
    const maxCx = Math.floor((item.x + item.radius) / this.cellSize);
    const minCz = Math.floor((item.z - item.radius) / this.cellSize);
    const maxCz = Math.floor((item.z + item.radius) / this.cellSize);

    for (let cz = minCz; cz <= maxCz; cz++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const key = `${cx}:${cz}`;
        const list = this.buckets.get(key) ?? [];
        list.push(item);
        this.buckets.set(key, list);
      }
    }
  }

  hasOverlap(x: number, z: number, radius: number, padding = 0.25): boolean {
    const checkR = radius + padding;
    const minCx = Math.floor((x - checkR) / this.cellSize);
    const maxCx = Math.floor((x + checkR) / this.cellSize);
    const minCz = Math.floor((z - checkR) / this.cellSize);
    const maxCz = Math.floor((z + checkR) / this.cellSize);

    for (let cz = minCz; cz <= maxCz; cz++) {
      for (let cx = minCx; cx <= maxCx; cx++) {
        const list = this.buckets.get(`${cx}:${cz}`);
        if (!list) {
          continue;
        }
        for (const item of list) {
          const minDist = item.radius + radius + padding;
          const dx = item.x - x;
          const dz = item.z - z;
          if (dx * dx + dz * dz < minDist * minDist) {
            return true;
          }
        }
      }
    }

    return false;
  }
}
