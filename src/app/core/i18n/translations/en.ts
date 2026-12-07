import { TranslationDictionary } from '../../models/app-settings.model';

export const EN_TRANSLATIONS: TranslationDictionary = {
  app: {
    title: 'PokéExpedition',
    subtitle: 'Offline-first procedural simulation and expeditions',
    skipToContent: 'Skip to main content',
    phaseBadge: 'Phase 00 — Foundation',
  },
  nav: {
    menu: 'Menu',
    play: 'Play',
    lab: 'Laboratory',
    settings: 'Settings',
    backToMenu: 'Back to menu',
  },
  status: {
    loading: 'Loading modules...',
    errorPrefix: 'Load error:',
    retry: 'Retry',
    unavailableTitle: 'Feature not yet implemented',
  },
  menu: {
    heading: 'Guild Base',
    description:
      'Phase 00 minimal shell. Navigate available areas and see which features are currently active.',
    playCardTitle: 'Play',
    playCardDesc: 'Active expedition and biome exploration (planned for phases 13–18).',
    labCardTitle: 'Laboratory',
    labCardDesc:
      'Procedural texture, asset, biome, and sprite inspection (planned for phases 05–12).',
    settingsCardTitle: 'Settings',
    settingsCardDesc: 'Switch interface language (PT-BR / EN) and visual theme.',
    openAction: 'Open',
    statusAvailable: 'Available',
    statusPreview: 'Unavailable in this phase',
  },
  play: {
    heading: 'Expedition (Play)',
    notice: 'The orthographic 3D world, movement, and combat are not implemented in Phase 00 yet.',
    roadmapHint:
      'This screen will be enabled incrementally from Phase 03 (Renderer) through Phase 18 (Vertical Slice).',
  },
  lab: {
    heading: 'Procedural Laboratory',
    notice:
      'Texture, vegetation, biome generators, and catalog importers are not implemented in Phase 00 yet.',
    roadmapHint: 'Laboratory modules will be added starting in Phase 05 (Texture Lab).',
  },
  settings: {
    heading: 'Settings',
    languageLabel: 'Interface language',
    languagePtBr: 'Português (Brasil)',
    languageEn: 'English',
    themeLabel: 'Visual theme',
    themeDark: 'Dark',
    themeLight: 'Light',
    savedNote: 'Preferences are applied immediately for this session.',
  },
};
