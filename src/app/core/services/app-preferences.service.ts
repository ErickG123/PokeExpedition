import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import {
  AppLanguage,
  AppLoadStatus,
  AppPreferences,
  AppTheme,
  QualityPreset,
} from '../models/app-settings.model';
import { PREFERENCES_STORAGE_ADAPTER } from './preferences-storage.adapter';

const DEFAULT_PREFERENCES: AppPreferences = {
  language: 'pt-BR',
  theme: 'dark',
  masterVolume: 70,
  qualityPreset: 'medium',
  reducedMotion: false,
};

@Injectable({ providedIn: 'root' })
export class AppPreferencesService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);
  private readonly storage = inject(PREFERENCES_STORAGE_ADAPTER);

  private readonly initial = this.loadInitialPreferences();

  readonly language = signal<AppLanguage>(this.initial.language);
  readonly theme = signal<AppTheme>(this.initial.theme);
  readonly masterVolume = signal<number>(this.initial.masterVolume);
  readonly qualityPreset = signal<QualityPreset>(this.initial.qualityPreset);
  readonly reducedMotion = signal<boolean>(this.initial.reducedMotion);

  readonly loadStatus = signal<AppLoadStatus>('ready');
  readonly errorMessage = signal<string | null>(null);

  readonly isLoading = computed(() => this.loadStatus() === 'loading');
  readonly hasError = computed(() => this.loadStatus() === 'error');

  readonly snapshot = computed<AppPreferences>(() => ({
    language: this.language(),
    theme: this.theme(),
    masterVolume: this.masterVolume(),
    qualityPreset: this.qualityPreset(),
    reducedMotion: this.reducedMotion(),
  }));

  constructor() {
    effect(() => {
      const lang = this.language();
      this.transloco.setActiveLang(lang);
      this.document.documentElement.lang = lang;
    });

    effect(() => {
      this.document.documentElement.dataset['theme'] = this.theme();
    });

    effect(() => {
      this.document.documentElement.dataset['reducedMotion'] = String(this.reducedMotion());
    });

    effect(() => {
      this.storage.save(this.snapshot());
    });
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
  }

  setMasterVolume(volume: number): void {
    const clamped = Math.max(0, Math.min(100, Math.round(volume)));
    this.masterVolume.set(clamped);
  }

  setQualityPreset(quality: QualityPreset): void {
    this.qualityPreset.set(quality);
  }

  setReducedMotion(enabled: boolean): void {
    this.reducedMotion.set(enabled);
  }

  setLoading(): void {
    this.loadStatus.set('loading');
    this.errorMessage.set(null);
  }

  setReady(): void {
    this.loadStatus.set('ready');
    this.errorMessage.set(null);
  }

  setError(message: string): void {
    this.loadStatus.set('error');
    this.errorMessage.set(message);
  }

  private loadInitialPreferences(): AppPreferences {
    const stored = this.storage.load();
    if (!stored) {
      return DEFAULT_PREFERENCES;
    }

    return {
      language: stored.language === 'en' ? 'en' : 'pt-BR',
      theme: stored.theme === 'light' ? 'light' : 'dark',
      masterVolume:
        typeof stored.masterVolume === 'number' && Number.isFinite(stored.masterVolume)
          ? Math.max(0, Math.min(100, Math.round(stored.masterVolume)))
          : DEFAULT_PREFERENCES.masterVolume,
      qualityPreset:
        stored.qualityPreset === 'low' ||
        stored.qualityPreset === 'medium' ||
        stored.qualityPreset === 'high'
          ? stored.qualityPreset
          : DEFAULT_PREFERENCES.qualityPreset,
      reducedMotion:
        typeof stored.reducedMotion === 'boolean'
          ? stored.reducedMotion
          : DEFAULT_PREFERENCES.reducedMotion,
    };
  }
}
