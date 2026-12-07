import { InjectionToken } from '@angular/core';
import { AppPreferences, PreferencesStorageAdapter } from '../models/app-settings.model';

const STORAGE_KEY = 'poke-expedition:preferences:v1';

export class BrowserPreferencesStorageAdapter implements PreferencesStorageAdapter {
  load(): Partial<AppPreferences> | null {
    try {
      if (typeof globalThis.localStorage === 'undefined') {
        return null;
      }
      const raw = globalThis.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as unknown;
      if (typeof parsed !== 'object' || parsed === null) {
        return null;
      }
      return parsed as Partial<AppPreferences>;
    } catch {
      return null;
    }
  }

  save(preferences: AppPreferences): void {
    try {
      if (typeof globalThis.localStorage === 'undefined') {
        return;
      }
      globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage quota or private-mode errors gracefully
    }
  }
}

export const PREFERENCES_STORAGE_ADAPTER = new InjectionToken<PreferencesStorageAdapter>(
  'PREFERENCES_STORAGE_ADAPTER',
  {
    providedIn: 'root',
    factory: () => new BrowserPreferencesStorageAdapter(),
  },
);
