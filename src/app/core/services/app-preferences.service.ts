import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { AppLanguage, AppLoadStatus, AppTheme } from '../models/app-settings.model';

@Injectable({ providedIn: 'root' })
export class AppPreferencesService {
  private readonly transloco = inject(TranslocoService);
  private readonly document = inject(DOCUMENT);

  readonly language = signal<AppLanguage>('pt-BR');
  readonly theme = signal<AppTheme>('dark');
  readonly loadStatus = signal<AppLoadStatus>('ready');
  readonly errorMessage = signal<string | null>(null);

  readonly isLoading = computed(() => this.loadStatus() === 'loading');
  readonly hasError = computed(() => this.loadStatus() === 'error');

  constructor() {
    effect(() => {
      const lang = this.language();
      this.transloco.setActiveLang(lang);
      this.document.documentElement.lang = lang;
    });

    effect(() => {
      const currentTheme = this.theme();
      this.document.documentElement.dataset['theme'] = currentTheme;
    });
  }

  setLanguage(language: AppLanguage): void {
    this.language.set(language);
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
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
}
