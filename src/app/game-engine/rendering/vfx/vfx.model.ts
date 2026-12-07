import { CoreBiomeKind } from '../../procedural';

export type VfxParticleKind = 'dust' | 'leaf' | 'spark' | 'water' | 'hit-flash';

export interface VfxParticle {
  active: boolean;
  kind: VfxParticleKind;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  colorHex: string;
}

export interface BiomeAtmospherePreset {
  readonly biomeKind: CoreBiomeKind;
  readonly fogColorHex: string;
  readonly fogDensity: number;
  readonly ambientTintHex: string;
  readonly daylightMultiplier: number;
}
