import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { createSeedValue } from '../../game-engine/domain';
import {
  BIOME_TERRAIN_PRESETS,
  BiomeTerrainConfig,
  MiniMapLayerMode,
  WorldGrid,
  exportBiomeConfigJson,
  generateWorldGrid,
  importBiomeConfigJson,
  parseHexRgb,
} from '../../game-engine/procedural';
import { TerrainPreviewRendererAdapter } from '../../game-engine/rendering';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-biome-editor',
  standalone: true,
  imports: [TranslocoPipe, BreadcrumbsComponent, StatePanelComponent],
  templateUrl: './biome-editor.component.html',
  styleUrl: './biome-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BiomeEditorComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly toastService = inject(ToastService);

  private readonly miniMapCanvas = viewChild<ElementRef<HTMLCanvasElement>>('miniMapCanvas');
  private readonly preview3dHost = viewChild.required<ElementRef<HTMLElement>>('preview3dHost');
  private terrainRenderer: TerrainPreviewRendererAdapter | null = null;
  private debounceTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly viewReady = signal(false);

  protected readonly presets = BIOME_TERRAIN_PRESETS;
  protected readonly selectedBiomeId = signal<string>(BIOME_TERRAIN_PRESETS[0].id);
  protected readonly activeConfig = signal<BiomeTerrainConfig>(BIOME_TERRAIN_PRESETS[0]);
  protected readonly seedInput = signal<number>(2026);
  protected readonly layerMode = signal<MiniMapLayerMode>('terrain');
  protected readonly jsonInput = signal<string>('');
  protected readonly importError = signal<string | null>(null);
  protected readonly webglSupported = signal<boolean>(true);

  protected readonly worldGrid = computed<WorldGrid>(() =>
    generateWorldGrid(this.activeConfig(), createSeedValue(this.seedInput())),
  );

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
      { label: this.transloco.translate('biomeEditor.heading') },
    ];
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.debounceTimer !== null) {
        clearTimeout(this.debounceTimer);
        this.debounceTimer = null;
      }
      this.terrainRenderer?.dispose();
      this.terrainRenderer = null;
    });

    effect(() => {
      if (!this.viewReady()) {
        return;
      }
      const grid = this.worldGrid();
      const layer = this.layerMode();

      if (this.debounceTimer !== null) {
        clearTimeout(this.debounceTimer);
      }
      this.debounceTimer = setTimeout(() => {
        this.paintMiniMap(grid, layer);
        this.terrainRenderer?.setWorldGrid(grid);
      }, 45);
    });
  }

  ngAfterViewInit(): void {
    const renderer = new TerrainPreviewRendererAdapter(this.preview3dHost().nativeElement);
    this.terrainRenderer = renderer;
    this.webglSupported.set(renderer.isWebGLSupported());
    this.viewReady.set(true);
  }

  selectBiome(id: string): void {
    const found = this.presets.find((b) => b.id === id);
    if (!found) {
      return;
    }
    this.selectedBiomeId.set(found.id);
    this.activeConfig.set(found);
    this.importError.set(null);
  }

  onSeedChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.seedInput.set(Number.isFinite(val) ? Math.trunc(val) : 0);
  }

  onSliderChange(key: 'heightScale' | 'waterLevel' | 'vegetationDensity', event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(val)) {
      return;
    }
    this.activeConfig.update((c) => ({ ...c, [key]: val }));
  }

  resetConfig(): void {
    this.selectBiome(this.selectedBiomeId());
    this.seedInput.set(2026);
    this.jsonInput.set('');
  }

  exportJson(): void {
    this.jsonInput.set(exportBiomeConfigJson(this.activeConfig()));
    this.importError.set(null);
    this.toastService.show(`${this.activeConfig().id} JSON`, 'info', 2500);
  }

  onJsonInputChange(event: Event): void {
    this.jsonInput.set((event.target as HTMLTextAreaElement).value);
  }

  applyImportedJson(): void {
    const res = importBiomeConfigJson(this.jsonInput());
    if (!res.valid || !res.value) {
      this.importError.set(res.errors.join(' '));
      return;
    }
    this.importError.set(null);
    this.activeConfig.set(res.value);
    this.toastService.show(res.value.id, 'success', 2500);
  }

  rotateLeft(): void {
    this.terrainRenderer?.rotateAzimuth(-Math.PI / 6);
  }

  zoomIn(): void {
    if (this.terrainRenderer) {
      this.terrainRenderer.setZoom(this.terrainRenderer.getZoom() * 1.2);
    }
  }

  zoomOut(): void {
    if (this.terrainRenderer) {
      this.terrainRenderer.setZoom(this.terrainRenderer.getZoom() * 0.85);
    }
  }

  private paintMiniMap(grid: WorldGrid, layer: MiniMapLayerMode): void {
    const canvas = this.miniMapCanvas()?.nativeElement;
    if (!canvas) {
      return;
    }
    canvas.width = grid.width;
    canvas.height = grid.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const rgba = new Uint8ClampedArray(grid.width * grid.height * 4);
    const low = parseHexRgb(grid.config.palette.lowColorHex);
    const mid = parseHexRgb(grid.config.palette.midColorHex);
    const high = parseHexRgb(grid.config.palette.highColorHex);
    const water = parseHexRgb(grid.config.palette.waterColorHex);

    for (let i = 0; i < grid.tiles.length; i++) {
      const t = grid.tiles[i];
      let r: number;
      let g: number;
      let b: number;

      if (layer === 'height') {
        const norm = Math.max(0, Math.min(1, (t.height + 0.3) / (grid.config.heightScale + 0.3)));
        const byte = Math.round(norm * 255);
        r = byte;
        g = byte;
        b = byte;
      } else if (layer === 'walkable') {
        if (t.water) {
          r = 40;
          g = 120;
          b = 200;
        } else if (t.walkable) {
          r = 92;
          g = 184;
          b = 116;
        } else {
          r = 90;
          g = 55;
          b = 55;
        }
      } else {
        const c = t.water
          ? water
          : t.height > grid.config.heightScale * 0.55
            ? high
            : t.height > 0.25
              ? mid
              : low;
        r = c.r;
        g = c.g;
        b = c.b;
      }

      const off = i * 4;
      rgba[off] = r;
      rgba[off + 1] = g;
      rgba[off + 2] = b;
      rgba[off + 3] = 255;
    }

    ctx.putImageData(new ImageData(rgba, grid.width, grid.height), 0, 0);
  }
}
