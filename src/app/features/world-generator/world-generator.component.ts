import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { WorldSessionService } from '../../core/services/world-session.service';
import { createSeedValue } from '../../game-engine/domain';
import {
  BIOME_TERRAIN_PRESETS,
  WorldDescriptor,
  composeWorld,
  parseHexRgb,
} from '../../game-engine/procedural';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-world-generator',
  standalone: true,
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './world-generator.component.html',
  styleUrl: './world-generator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorldGeneratorComponent implements AfterViewInit {
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly toastService = inject(ToastService);
  private readonly worldSession = inject(WorldSessionService);

  private readonly mapCanvas = viewChild<ElementRef<HTMLCanvasElement>>('mapCanvas');
  private readonly viewReady = signal(false);

  protected readonly biomes = BIOME_TERRAIN_PRESETS;
  protected readonly selectedBiomeId = signal<string>(BIOME_TERRAIN_PRESETS[0].id);
  protected readonly seedInput = signal<number>(2026);
  protected readonly generationTrigger = signal<number>(0);

  protected readonly showElevation = signal<boolean>(true);
  protected readonly showWater = signal<boolean>(true);
  protected readonly showCollision = signal<boolean>(true);
  protected readonly showPaths = signal<boolean>(true);
  protected readonly showSpawns = signal<boolean>(true);
  protected readonly showHeatmap = signal<boolean>(false);

  protected readonly hasExported = signal<boolean>(false);
  protected readonly inspectedSummary = signal<string | null>(null);

  protected readonly world = computed<WorldDescriptor>(() => {
    this.generationTrigger();
    const cfg = this.biomes.find((b) => b.id === this.selectedBiomeId()) ?? this.biomes[0];
    return composeWorld(cfg, createSeedValue(this.seedInput()));
  });

  protected readonly exportedJson = computed<string>(() => {
    if (!this.hasExported()) {
      return '';
    }
    const desc = this.world();
    return JSON.stringify(
      {
        schemaVersion: desc.schemaVersion,
        seed: desc.seed,
        biomeId: desc.biomeId,
        worldHash: desc.worldHash,
        pois: desc.pois,
        enemySpawns: desc.enemySpawns,
        placementsCount: desc.placements.length,
        validation: desc.validation,
      },
      null,
      2,
    );
  });

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
      { label: this.transloco.translate('worldGen.heading') },
    ];
  });

  constructor() {
    effect(() => {
      if (!this.viewReady()) {
        return;
      }
      const desc = this.world();
      this.showElevation();
      this.showWater();
      this.showCollision();
      this.showPaths();
      this.showSpawns();
      this.showHeatmap();
      this.drawWorldMap(desc);
    });
  }

  ngAfterViewInit(): void {
    this.viewReady.set(true);
  }

  selectBiome(id: string): void {
    this.selectedBiomeId.set(id);
    this.inspectedSummary.set(null);
  }

  onSeedChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.seedInput.set(Number.isFinite(val) ? Math.trunc(val) : 0);
    this.inspectedSummary.set(null);
  }

  pickRandomSeed(): void {
    const arr = new Uint32Array(1);
    if (typeof globalThis.crypto?.getRandomValues === 'function') {
      globalThis.crypto.getRandomValues(arr);
      this.seedInput.set(arr[0] % 100_000);
    } else {
      this.seedInput.update((s) => (s + 7919) % 100_000);
    }
    this.inspectedSummary.set(null);
  }

  regenerate(): void {
    this.generationTrigger.update((n) => n + 1);
    this.inspectedSummary.set(null);
  }

  exportJson(): void {
    const desc = this.world();
    this.hasExported.set(true);
    this.toastService.show(`World ${desc.worldHash}`, 'info', 2500);
  }

  openVisualPreview(): void {
    const desc = this.world();
    this.worldSession.generateSync(desc.biomeId, desc.seed, 'default', true);
    void this.router.navigate(['/dev-tools/visual-lab'], {
      queryParams: { seed: desc.seed, biome: desc.grid.config.kind },
    });
  }

  openPlayTest(): void {
    const desc = this.world();
    this.worldSession.generateSync(desc.biomeId, desc.seed, 'default', true);
    void this.router.navigate(['/play'], {
      queryParams: { seed: desc.seed, biome: desc.grid.config.kind, preview: '1' },
    });
  }

  onCanvasClick(event: MouseEvent): void {
    const canvas = this.mapCanvas()?.nativeElement;
    if (!canvas) {
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const desc = this.world();
    const tx = Math.max(
      0,
      Math.min(
        desc.grid.width - 1,
        Math.floor(((event.clientX - rect.left) / rect.width) * desc.grid.width),
      ),
    );
    const tz = Math.max(
      0,
      Math.min(
        desc.grid.height - 1,
        Math.floor(((event.clientY - rect.top) / rect.height) * desc.grid.height),
      ),
    );

    const tile = desc.grid.tiles[tz * desc.grid.width + tx];
    const poi = desc.pois.find((p) => Math.hypot(p.tileX - tx, p.tileZ - tz) <= 2);
    const obj = desc.placements.find((o) => Math.hypot(o.tileX - tx, o.tileZ - tz) <= 1.5);

    const parts = [
      `Tile (${tx}, ${tz}) · h=${tile.height} · ${tile.surfaceKind} · walkable=${tile.walkable}`,
    ];
    if (poi) {
      parts.push(`POI: ${poi.id} (${poi.kind})`);
    }
    if (obj) {
      parts.push(`Object: ${obj.presetId} (${obj.category}, solid=${obj.solid})`);
    }
    this.inspectedSummary.set(parts.join(' | '));
  }

  private drawWorldMap(desc: WorldDescriptor): void {
    const canvas = this.mapCanvas()?.nativeElement;
    if (!canvas) {
      return;
    }
    const scale = 6;
    canvas.width = desc.grid.width * scale;
    canvas.height = desc.grid.height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const low = parseHexRgb(desc.grid.config.palette.lowColorHex);
    const mid = parseHexRgb(desc.grid.config.palette.midColorHex);
    const high = parseHexRgb(desc.grid.config.palette.highColorHex);
    const water = parseHexRgb(desc.grid.config.palette.waterColorHex);

    for (const t of desc.grid.tiles) {
      if (this.showHeatmap()) {
        const density = Math.min(255, Math.round(t.moisture * 255));
        ctx.fillStyle = `rgb(${density}, ${Math.round(density * 0.5)}, 40)`;
      } else if (t.water && this.showWater()) {
        ctx.fillStyle = `rgb(${water.r}, ${water.g}, ${water.b})`;
      } else if (this.showElevation()) {
        const c =
          t.height > desc.grid.config.heightScale * 0.55 ? high : t.height > 0.25 ? mid : low;
        ctx.fillStyle = `rgb(${c.r}, ${c.g}, ${c.b})`;
      } else {
        ctx.fillStyle = '#263028';
      }
      ctx.fillRect(t.tileX * scale, t.tileZ * scale, scale, scale);

      if (this.showCollision() && !t.walkable && !t.water) {
        ctx.fillStyle = 'rgba(180, 60, 60, 0.35)';
        ctx.fillRect(t.tileX * scale, t.tileZ * scale, scale, scale);
      }
    }

    if (this.showPaths()) {
      ctx.fillStyle = '#d9bf82';
      for (const seg of desc.paths) {
        for (const pt of seg.tiles) {
          ctx.fillRect(pt.tileX * scale, pt.tileZ * scale, scale, scale);
        }
      }
    }

    for (const obj of desc.placements) {
      ctx.fillStyle = obj.solid ? '#1c2b1e' : '#7be098';
      ctx.fillRect(obj.tileX * scale, obj.tileZ * scale, scale, scale);
    }

    if (this.showSpawns()) {
      ctx.fillStyle = '#e05252';
      for (const sp of desc.enemySpawns) {
        ctx.fillRect(sp.tileX * scale - 1, sp.tileZ * scale - 1, scale + 2, scale + 2);
      }
      for (const poi of desc.pois) {
        ctx.fillStyle =
          poi.kind === 'spawn' ? '#5cb874' : poi.kind === 'exit' ? '#4ec7e8' : '#f5c542';
        ctx.fillRect(poi.tileX * scale - 2, poi.tileZ * scale - 2, scale + 4, scale + 4);
      }
    }
  }
}
