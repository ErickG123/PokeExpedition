import { TestBed } from '@angular/core/testing';
import { provideTransloco } from '@jsverse/transloco';
import { StaticTranslocoLoader } from '../i18n/transloco-loader';
import { AppPreferences, PreferencesStorageAdapter } from '../models/app-settings.model';
import { AppPreferencesService } from './app-preferences.service';
import { PREFERENCES_STORAGE_ADAPTER } from './preferences-storage.adapter';

describe('AppPreferencesService', () => {
  let savedSnapshots: AppPreferences[];

  beforeEach(() => {
    savedSnapshots = [];
    const mockAdapter: PreferencesStorageAdapter = {
      load: () => ({
        language: 'en',
        theme: 'light',
        masterVolume: 45,
        qualityPreset: 'high',
        reducedMotion: true,
      }),
      save: (prefs) => {
        savedSnapshots.push(prefs);
      },
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: PREFERENCES_STORAGE_ADAPTER, useValue: mockAdapter },
        provideTransloco({
          config: {
            availableLangs: ['pt-BR', 'en'],
            defaultLang: 'pt-BR',
            reRenderOnLangChange: true,
          },
          loader: StaticTranslocoLoader,
        }),
      ],
    });
  });

  it('loads persisted preferences from adapter and clamps volume', () => {
    const service = TestBed.inject(AppPreferencesService);
    expect(service.language()).toBe('en');
    expect(service.theme()).toBe('light');
    expect(service.masterVolume()).toBe(45);
    expect(service.qualityPreset()).toBe('high');
    expect(service.reducedMotion()).toBe(true);

    service.setMasterVolume(150);
    expect(service.masterVolume()).toBe(100);
    service.setMasterVolume(-20);
    expect(service.masterVolume()).toBe(0);

    TestBed.flushEffects();
    expect(savedSnapshots.length).toBeGreaterThan(0);
  });
});
