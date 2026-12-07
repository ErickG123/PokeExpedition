export type SoundEffectKind = 'ui-click' | 'footstep' | 'attack' | 'hit' | 'capture' | 'heal';

export interface AudioMixerSettings {
  readonly masterVolume: number;
  readonly sfxVolume: number;
  readonly ambientVolume: number;
  readonly muted: boolean;
}
