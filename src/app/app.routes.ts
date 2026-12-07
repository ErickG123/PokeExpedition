import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/menu/menu.component').then((m) => m.MenuComponent),
  },
  {
    path: 'play',
    loadComponent: () => import('./features/play/play.component').then((m) => m.PlayComponent),
  },
  {
    path: 'dev-tools',
    loadComponent: () =>
      import('./features/dev-tools/dev-tools.component').then((m) => m.DevToolsComponent),
  },
  {
    path: 'dev-tools/design-system',
    loadComponent: () =>
      import('./features/design-system/design-system-demo.component').then(
        (m) => m.DesignSystemDemoComponent,
      ),
  },
  {
    path: 'dev-tools/texture-lab',
    loadComponent: () =>
      import('./features/texture-lab/texture-lab.component').then((m) => m.TextureLabComponent),
  },
  {
    path: 'dev-tools/asset-generator',
    loadComponent: () =>
      import('./features/asset-generator/asset-generator.component').then(
        (m) => m.AssetGeneratorComponent,
      ),
  },
  {
    path: 'dev-tools/sprite-lab',
    loadComponent: () =>
      import('./features/sprite-lab/sprite-lab.component').then((m) => m.SpriteLabComponent),
  },
  {
    path: 'dev-tools/biome-editor',
    loadComponent: () =>
      import('./features/biome-editor/biome-editor.component').then((m) => m.BiomeEditorComponent),
  },
  {
    path: 'dev-tools/world-generator',
    loadComponent: () =>
      import('./features/world-generator/world-generator.component').then(
        (m) => m.WorldGeneratorComponent,
      ),
  },
  {
    path: 'dev-tools/performance-lab',
    loadComponent: () =>
      import('./features/performance-lab/performance-lab.component').then(
        (m) => m.PerformanceLabComponent,
      ),
  },
  {
    path: 'dev-tools/catalog-inspector',
    loadComponent: () =>
      import('./features/catalog-inspector/catalog-inspector.component').then(
        (m) => m.CatalogInspectorComponent,
      ),
  },
  {
    path: 'dev-tools/ai-arena',
    loadComponent: () =>
      import('./features/ai-arena/ai-arena.component').then((m) => m.AiArenaComponent),
  },
  {
    path: 'dev-tools/battle-sandbox',
    loadComponent: () =>
      import('./features/battle-sandbox/battle-sandbox.component').then(
        (m) => m.BattleSandboxComponent,
      ),
  },
  {
    path: 'collection',
    loadComponent: () =>
      import('./features/collection/collection.component').then((m) => m.CollectionComponent),
  },
  {
    path: 'saves',
    loadComponent: () =>
      import('./features/save-manager/save-manager.component').then((m) => m.SaveManagerComponent),
  },
  {
    path: 'guild',
    loadComponent: () =>
      import('./features/guild-hub/guild-hub.component').then((m) => m.GuildHubComponent),
  },
  {
    path: 'dev-tools/visual-lab',
    loadComponent: () =>
      import('./features/visual-lab/visual-lab.component').then((m) => m.VisualLabComponent),
  },
  {
    path: 'lab',
    redirectTo: 'dev-tools',
    pathMatch: 'full',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./features/settings/settings.component').then((m) => m.SettingsComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
