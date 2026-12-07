import { ProceduralAudioAdapter } from './procedural-audio.adapter';

describe('ProceduralAudioAdapter', () => {
  it('computes effective SFX gain, respects mute, requires gesture unlock, and disposes cleanly', () => {
    const audio = new ProceduralAudioAdapter();
    audio.setMixer({ masterVolume: 0.8, sfxVolume: 0.5, ambientVolume: 0.4, muted: false });
    expect(audio.getEffectiveSfxGain()).toBeCloseTo(0.4, 3);

    // Must not play before gesture unlock
    expect(audio.isUnlocked()).toBe(false);
    expect(audio.playSfx('ui-click')).toBe(false);

    audio.unlockFromGesture();
    expect(audio.isUnlocked()).toBe(true);

    audio.setMixer({ masterVolume: 0.8, sfxVolume: 0.5, ambientVolume: 0.4, muted: true });
    expect(audio.getEffectiveSfxGain()).toBe(0);

    audio.dispose();
    expect(audio.isUnlocked()).toBe(false);
  });
});
