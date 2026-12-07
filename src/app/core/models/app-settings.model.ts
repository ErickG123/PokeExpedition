export type AppLanguage = 'pt-BR' | 'en';

export type AppTheme = 'light' | 'dark';

export type QualityPreset = 'low' | 'medium' | 'high';

export type AppLoadStatus = 'ready' | 'loading' | 'error';

export interface AppPreferences {
  readonly language: AppLanguage;
  readonly theme: AppTheme;
  readonly masterVolume: number;
  readonly qualityPreset: QualityPreset;
  readonly reducedMotion: boolean;
}

export interface PreferencesStorageAdapter {
  load(): Partial<AppPreferences> | null;
  save(preferences: AppPreferences): void;
}

export interface TranslationDictionary {
  readonly app: {
    readonly title: string;
    readonly subtitle: string;
    readonly skipToContent: string;
    readonly phaseBadge: string;
    readonly mainNavLabel: string;
  };
  readonly nav: {
    readonly menu: string;
    readonly play: string;
    readonly devTools: string;
    readonly designSystem: string;
    readonly settings: string;
    readonly backToMenu: string;
  };
  readonly status: {
    readonly loading: string;
    readonly errorPrefix: string;
    readonly retry: string;
    readonly unavailableTitle: string;
    readonly dismiss: string;
    readonly close: string;
  };
  readonly menu: {
    readonly heading: string;
    readonly description: string;
    readonly newGame: string;
    readonly newGameDesc: string;
    readonly continueGame: string;
    readonly continueDisabledHint: string;
    readonly devToolsTitle: string;
    readonly devToolsDesc: string;
    readonly settingsTitle: string;
    readonly settingsDesc: string;
    readonly openAction: string;
    readonly statusAvailable: string;
    readonly statusPreview: string;
    readonly statusLocked: string;
    readonly newGameModalTitle: string;
    readonly newGameModalBody: string;
    readonly openViewportPreview: string;
  };
  readonly play: {
    readonly heading: string;
    readonly webglUnavailableTitle: string;
    readonly webglUnavailableDesc: string;
    readonly hudZoneLabel: string;
    readonly hudTeamLabel: string;
    readonly hudStatusReady: string;
    readonly hudStatusPaused: string;
    readonly hudExit: string;
    readonly hudZoomIn: string;
    readonly hudZoomOut: string;
    readonly hudDebugGrid: string;
    readonly hudPause: string;
    readonly hudResume: string;
    readonly hudPickedTile: string;
  };
  readonly devTools: {
    readonly heading: string;
    readonly description: string;
    readonly designSystemTitle: string;
    readonly designSystemDesc: string;
    readonly textureLabTitle: string;
    readonly textureLabDesc: string;
    readonly assetGenTitle: string;
    readonly assetGenDesc: string;
    readonly biomeEditorTitle: string;
    readonly biomeEditorDesc: string;
    readonly spriteLabTitle: string;
    readonly spriteLabDesc: string;
    readonly openTool: string;
  };
  readonly textureLab: {
    readonly heading: string;
    readonly description: string;
    readonly recipeLabel: string;
    readonly seedLabel: string;
    readonly resolutionLabel: string;
    readonly paletteLabel: string;
    readonly previewZoomTitle: string;
    readonly previewTiledTitle: string;
    readonly variantCompareTitle: string;
    readonly hashLabel: string;
    readonly resetBtn: string;
    readonly exportPngBtn: string;
    readonly exportJsonBtn: string;
    readonly importJsonLabel: string;
    readonly importJsonBtn: string;
    readonly historyTitle: string;
    readonly presets: {
      readonly grass: string;
      readonly dirt: string;
      readonly stone: string;
      readonly sand: string;
      readonly snow: string;
      readonly lava: string;
      readonly wood: string;
      readonly roof: string;
      readonly water: string;
    };
  };
  readonly assetGen: {
    readonly heading: string;
    readonly description: string;
    readonly galleryLabel: string;
    readonly seedLabel: string;
    readonly heightLabel: string;
    readonly radiusLabel: string;
    readonly countLabel: string;
    readonly helpersToggle: string;
    readonly rotateBtn: string;
    readonly zoomInBtn: string;
    readonly zoomOutBtn: string;
    readonly resetBtn: string;
    readonly exportJsonBtn: string;
    readonly stress500Btn: string;
    readonly metricsLabel: string;
    readonly modeFlora: string;
    readonly modeStructures: string;
    readonly modeVillage: string;
    readonly toggleOpenState: string;
    readonly widthLabel: string;
    readonly presets: {
      readonly treePine: string;
      readonly treeRound: string;
      readonly treeDead: string;
      readonly bush: string;
      readonly berryBush: string;
      readonly grassTuft: string;
      readonly flower: string;
      readonly mushroom: string;
      readonly rock: string;
      readonly crystal: string;
      readonly fallenLog: string;
    };
    readonly structures: {
      readonly cabin: string;
      readonly bridge: string;
      readonly fence: string;
      readonly chest: string;
      readonly portal: string;
      readonly signpost: string;
      readonly well: string;
      readonly bench: string;
      readonly lamppost: string;
    };
  };
  readonly spriteLab: {
    readonly heading: string;
    readonly description: string;
    readonly speciesLabel: string;
    readonly formDefault: string;
    readonly formShiny: string;
    readonly animationLabel: string;
    readonly directionLabel: string;
    readonly playBtn: string;
    readonly pauseBtn: string;
    readonly stepBtn: string;
    readonly speedLabel: string;
    readonly zoomLabel: string;
    readonly gridToggle: string;
    readonly bboxToggle: string;
    readonly pivotToggle: string;
    readonly offsetsToggle: string;
    readonly creditsTitle: string;
    readonly missingAnimsTitle: string;
    readonly frameReadout: string;
    readonly demoModeToggle: string;
    readonly scaleOverrideLabel: string;
    readonly pivotXLabel: string;
    readonly pivotYLabel: string;
    readonly exportOverrideBtn: string;
  };
  readonly starter: {
    readonly chooseHeading: string;
    readonly chooseDesc: string;
    readonly startExpeditionBtn: string;
    readonly statsLabel: string;
  };
  readonly biomeEditor: {
    readonly heading: string;
    readonly description: string;
    readonly seedLabel: string;
    readonly heightScaleLabel: string;
    readonly waterLevelLabel: string;
    readonly densityLabel: string;
    readonly layerTerrain: string;
    readonly layerHeight: string;
    readonly layerWalkable: string;
    readonly miniMapTitle: string;
    readonly preview3dTitle: string;
    readonly hashLabel: string;
    readonly walkableLabel: string;
    readonly resetBtn: string;
    readonly exportJsonBtn: string;
    readonly importJsonBtn: string;
    readonly biomes: {
      readonly forest: string;
      readonly cave: string;
      readonly coast: string;
    };
  };
  readonly worldGen: {
    readonly heading: string;
    readonly description: string;
    readonly randomSeedBtn: string;
    readonly regenerateBtn: string;
    readonly exportJsonBtn: string;
    readonly layerElevation: string;
    readonly layerWater: string;
    readonly layerCollision: string;
    readonly layerPaths: string;
    readonly layerSpawns: string;
    readonly layerHeatmap: string;
    readonly validationTitle: string;
    readonly connectedLabel: string;
    readonly inspectorTitle: string;
    readonly inspectorHint: string;
  };
  readonly perfLab: {
    readonly heading: string;
    readonly description: string;
    readonly mapSizeLabel: string;
    readonly biomeLabel: string;
    readonly qualityLabel: string;
    readonly seedLabel: string;
    readonly runBenchmark: string;
    readonly runRapid20: string;
    readonly cancelRun: string;
    readonly exportJson: string;
    readonly retryBtn: string;
    readonly simulateContextLost: string;
    readonly progressLabel: string;
    readonly metricsTitle: string;
    readonly hardwareTitle: string;
    readonly contextLostNotice: string;
    readonly rapidResultLabel: string;
  };
  readonly catalogInspector: {
    readonly heading: string;
    readonly description: string;
    readonly searchPlaceholder: string;
    readonly typeFilterLabel: string;
    readonly allTypes: string;
    readonly startersOnly: string;
    readonly exportSelection: string;
    readonly validationTitle: string;
    readonly manifestDiffTitle: string;
    readonly speciesDetailsTitle: string;
  };
  readonly aiArena: {
    readonly heading: string;
    readonly description: string;
    readonly swapLeaderBtn: string;
    readonly stepTickBtn: string;
    readonly playPauseBtn: string;
    readonly resetBtn: string;
    readonly metricsTitle: string;
  };
  readonly battleSandbox: {
    readonly heading: string;
    readonly description: string;
    readonly invulnToggle: string;
    readonly autoAttackBtn: string;
    readonly skill1Btn: string;
    readonly skill2Btn: string;
    readonly healBtn: string;
    readonly resetBtn: string;
    readonly logTitle: string;
  };
  readonly collection: {
    readonly heading: string;
    readonly description: string;
    readonly partyTitle: string;
    readonly rosterTitle: string;
    readonly trainXpBtn: string;
    readonly simulateCaptureBtn: string;
    readonly togglePartyBtn: string;
  };
  readonly saves: {
    readonly heading: string;
    readonly description: string;
    readonly createSnapshotBtn: string;
    readonly deleteBtn: string;
    readonly exportBtn: string;
    readonly previewImportBtn: string;
    readonly confirmImportBtn: string;
  };
  readonly guild: {
    readonly heading: string;
    readonly description: string;
    readonly startExpeditionBtn: string;
    readonly healPartyBtn: string;
    readonly victoryBtn: string;
    readonly defeatBtn: string;
    readonly abandonBtn: string;
    readonly historyTitle: string;
  };
  readonly visualLab: {
    readonly heading: string;
    readonly description: string;
    readonly sunIntensityLabel: string;
    readonly hemiIntensityLabel: string;
    readonly exposureLabel: string;
    readonly fogFarLabel: string;
    readonly qualityLabel: string;
    readonly telemetryLabel: string;
    readonly resetBtn: string;
  };
  readonly designSystem: {
    readonly heading: string;
    readonly description: string;
    readonly tokensSection: string;
    readonly iconsSection: string;
    readonly statesSection: string;
    readonly overlaysSection: string;
    readonly openModalBtn: string;
    readonly showToastBtn: string;
    readonly modalTitle: string;
    readonly modalBody: string;
    readonly toastSample: string;
  };
  readonly settings: {
    readonly heading: string;
    readonly languageLabel: string;
    readonly languagePtBr: string;
    readonly languageEn: string;
    readonly themeLabel: string;
    readonly themeDark: string;
    readonly themeLight: string;
    readonly volumeLabel: string;
    readonly qualityLabel: string;
    readonly qualityLow: string;
    readonly qualityMedium: string;
    readonly qualityHigh: string;
    readonly reducedMotionLabel: string;
    readonly reducedMotionToggle: string;
    readonly savedNote: string;
  };
}
