export type AppLanguage = 'pt-BR' | 'en';

export type AppTheme = 'light' | 'dark';

export type AppLoadStatus = 'ready' | 'loading' | 'error';

export interface AppPreferences {
  readonly language: AppLanguage;
  readonly theme: AppTheme;
}

export interface TranslationDictionary {
  readonly app: {
    readonly title: string;
    readonly subtitle: string;
    readonly skipToContent: string;
    readonly phaseBadge: string;
  };
  readonly nav: {
    readonly menu: string;
    readonly play: string;
    readonly lab: string;
    readonly settings: string;
    readonly backToMenu: string;
  };
  readonly status: {
    readonly loading: string;
    readonly errorPrefix: string;
    readonly retry: string;
    readonly unavailableTitle: string;
  };
  readonly menu: {
    readonly heading: string;
    readonly description: string;
    readonly playCardTitle: string;
    readonly playCardDesc: string;
    readonly labCardTitle: string;
    readonly labCardDesc: string;
    readonly settingsCardTitle: string;
    readonly settingsCardDesc: string;
    readonly openAction: string;
    readonly statusAvailable: string;
    readonly statusPreview: string;
  };
  readonly play: {
    readonly heading: string;
    readonly notice: string;
    readonly roadmapHint: string;
  };
  readonly lab: {
    readonly heading: string;
    readonly notice: string;
    readonly roadmapHint: string;
  };
  readonly settings: {
    readonly heading: string;
    readonly languageLabel: string;
    readonly languagePtBr: string;
    readonly languageEn: string;
    readonly themeLabel: string;
    readonly themeDark: string;
    readonly themeLight: string;
    readonly savedNote: string;
  };
}
