import { CoreBiomeKind } from '../../procedural';
import { BiomeAtmospherePreset, VfxParticle, VfxParticleKind } from './vfx.model';

export const BIOME_ATMOSPHERE_PRESETS: Readonly<Record<string, BiomeAtmospherePreset>> = {
  forest: {
    biomeKind: 'forest',
    fogColorHex: '#203627',
    fogDensity: 0.014,
    ambientTintHex: '#d8f3dc',
    daylightMultiplier: 1.0,
  },
  cave: {
    biomeKind: 'cave',
    fogColorHex: '#191b2e',
    fogDensity: 0.022,
    ambientTintHex: '#a5b4fc',
    daylightMultiplier: 0.72,
  },
  coast: {
    biomeKind: 'coast',
    fogColorHex: '#254a61',
    fogDensity: 0.011,
    ambientTintHex: '#e0f2fe',
    daylightMultiplier: 1.12,
  },
};

export function getAtmosphereForBiome(kind: CoreBiomeKind): BiomeAtmospherePreset {
  return BIOME_ATMOSPHERE_PRESETS[kind] ?? BIOME_ATMOSPHERE_PRESETS['forest'];
}

/**
 * Fixed-capacity pre-allocated VFX particle pool with reducedMotion suppression.
 */
export class ProceduralVfxPool {
  private readonly particles: VfxParticle[];
  private cursor = 0;
  private reducedMotion = false;

  constructor(private readonly capacity = 64) {
    this.particles = Array.from({ length: capacity }, () => ({
      active: false,
      kind: 'dust',
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      life: 0,
      maxLife: 1,
      colorHex: '#ffffff',
    }));
  }

  setReducedMotion(enabled: boolean): void {
    this.reducedMotion = enabled;
    if (enabled) {
      for (const p of this.particles) {
        p.active = false;
      }
    }
  }

  spawn(
    kind: VfxParticleKind,
    x: number,
    y: number,
    z: number,
    vx = 0,
    vy = 0.6,
    vz = 0,
    maxLife = 0.5,
    colorHex = '#d8f3dc',
  ): boolean {
    if (this.reducedMotion) {
      return false;
    }
    const slot = this.particles[this.cursor];
    this.cursor = (this.cursor + 1) % this.capacity;
    slot.active = true;
    slot.kind = kind;
    slot.x = x;
    slot.y = y;
    slot.z = z;
    slot.vx = vx;
    slot.vy = vy;
    slot.vz = vz;
    slot.life = maxLife;
    slot.maxLife = maxLife;
    slot.colorHex = colorHex;
    return true;
  }

  step(dtSeconds: number): void {
    const dt = Math.max(0, Math.min(0.1, dtSeconds));
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
  }

  getActiveCount(): number {
    let count = 0;
    for (const p of this.particles) {
      if (p.active) count++;
    }
    return count;
  }

  getCapacity(): number {
    return this.capacity;
  }
}
