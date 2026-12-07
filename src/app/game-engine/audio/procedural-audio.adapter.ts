import { AudioMixerSettings, SoundEffectKind } from './audio.model';

/**
 * Pure Web Audio API procedural sound synthesizer.
 * Zero external audio assets; initializes/resumes AudioContext only after a user gesture.
 */
export class ProceduralAudioAdapter {
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private disposed = false;
  private mixer: AudioMixerSettings = {
    masterVolume: 0.7,
    sfxVolume: 0.8,
    ambientVolume: 0.5,
    muted: false,
  };

  setMixer(settings: AudioMixerSettings): void {
    this.mixer = {
      masterVolume: Math.max(0, Math.min(1, settings.masterVolume)),
      sfxVolume: Math.max(0, Math.min(1, settings.sfxVolume)),
      ambientVolume: Math.max(0, Math.min(1, settings.ambientVolume)),
      muted: settings.muted,
    };
  }

  getEffectiveSfxGain(): number {
    if (this.mixer.muted) {
      return 0;
    }
    return Number((this.mixer.masterVolume * this.mixer.sfxVolume).toFixed(4));
  }

  isUnlocked(): boolean {
    return this.unlocked;
  }

  unlockFromGesture(): boolean {
    if (this.disposed) {
      return false;
    }
    this.unlocked = true;
    const AudioCtx =
      typeof globalThis !== 'undefined'
        ? (globalThis as unknown as { AudioContext?: typeof AudioContext }).AudioContext
        : undefined;
    if (!AudioCtx) {
      return false;
    }
    if (!this.ctx) {
      try {
        this.ctx = new AudioCtx();
      } catch {
        this.ctx = null;
        return false;
      }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => undefined);
    }
    return true;
  }

  playSfx(kind: SoundEffectKind): boolean {
    if (this.disposed || !this.unlocked) {
      return false;
    }
    const gainValue = this.getEffectiveSfxGain();
    if (gainValue <= 0 || !this.ctx) {
      return false;
    }

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const profile = this.profileFor(kind);
    osc.type = profile.wave;
    osc.frequency.setValueAtTime(profile.freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, profile.freqEnd),
      now + profile.duration,
    );

    gain.gain.setValueAtTime(gainValue * 0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + profile.duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + profile.duration);
    return true;
  }

  dispose(): void {
    this.disposed = true;
    this.unlocked = false;
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined);
      this.ctx = null;
    }
  }

  private profileFor(kind: SoundEffectKind): {
    wave: OscillatorType;
    freqStart: number;
    freqEnd: number;
    duration: number;
  } {
    switch (kind) {
      case 'ui-click':
        return { wave: 'triangle', freqStart: 540, freqEnd: 720, duration: 0.06 };
      case 'footstep':
        return { wave: 'sine', freqStart: 130, freqEnd: 70, duration: 0.05 };
      case 'attack':
        return { wave: 'sawtooth', freqStart: 360, freqEnd: 140, duration: 0.12 };
      case 'hit':
        return { wave: 'square', freqStart: 180, freqEnd: 65, duration: 0.11 };
      case 'capture':
        return { wave: 'sine', freqStart: 420, freqEnd: 880, duration: 0.25 };
      case 'heal':
        return { wave: 'triangle', freqStart: 392, freqEnd: 660, duration: 0.22 };
    }
  }
}
