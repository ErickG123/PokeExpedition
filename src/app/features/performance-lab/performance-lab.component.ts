import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { QualityPreset } from '../../core/models/app-settings.model';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { createSeedValue } from '../../game-engine/domain';
import {
  BIOME_TERRAIN_PRESETS,
  CoreBiomeKind,
  MapSizeOption,
  WorldGenCoordinator,
  WorldGenStage,
  createBrowserWorldGenWorkerPort,
} from '../../game-engine/procedural';
import {
  BenchmarkRendererAdapter,
  BenchmarkRunMetrics,
  QUALITY_TIER_SETTINGS,
} from '../../game-engine/rendering';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-performance-lab',
  imports: [TranslocoPipe, BreadcrumbsComponent, AppIconComponent, StatePanelComponent],
  templateUrl: './performance-lab.component.html',
  styleUrl: './performance-lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PerformanceLabComponent implements AfterViewInit, OnDestroy {
  private readonly transloco = inject(TranslocoService);
  private readonly prefs = inject(AppPreferencesService);
  private readonly toast = inject(ToastService);

  @ViewChild('canvasHost', { static: true }) canvasHost?: ElementRef<HTMLDivElement>;

  private readonly coordinator = new WorldGenCoordinator(() => createBrowserWorldGenWorkerPort());
  private benchmarkAdapter: BenchmarkRendererAdapter | null = null;
  private destroyed = false;

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
    { label: 'Performance Lab' },
  ]);

  readonly biomes = BIOME_TERRAIN_PRESETS;
  readonly mapSizes: readonly MapSizeOption[] = [64, 128, 256];
  readonly qualityOptions: readonly QualityPreset[] = ['low', 'medium', 'high'];

  readonly selectedBiome = signal<CoreBiomeKind>('forest');
  readonly selectedMapSize = signal<MapSizeOption>(64);
  readonly selectedQuality = signal<QualityPreset>(this.prefs.qualityPreset());
  readonly seedInput = signal<number>(2026);

  readonly running = signal<boolean>(false);
  readonly progressPercent = signal<number>(0);
  readonly progressStage = signal<WorldGenStage>('terrain');
  readonly errorMessage = signal<string | null>(null);
  readonly contextLost = signal<boolean>(false);
  readonly metrics = signal<BenchmarkRunMetrics | null>(null);
  readonly rapidTestSummary = signal<string | null>(null);

  readonly qualityProfile = computed(() => QUALITY_TIER_SETTINGS[this.selectedQuality()]);

  readonly exportedJson = computed(() => {
    const m = this.metrics();
    return m ? JSON.stringify(m, null, 2) : '';
  });

  ngAfterViewInit(): void {
    const host = this.canvasHost?.nativeElement;
    if (host) {
      this.benchmarkAdapter = new BenchmarkRendererAdapter(host);
    }
    void this.runBenchmark();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.coordinator.dispose();
    this.benchmarkAdapter?.dispose();
    this.benchmarkAdapter = null;
  }

  onSeedChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.seedInput.set(Math.floor(val));
    }
  }

  cancelActive(): void {
    this.coordinator.cancelActive();
    this.running.set(false);
    this.progressPercent.set(0);
  }

  simulateContextLoss(): void {
    this.benchmarkAdapter?.simulateContextLoss();
    this.contextLost.set(true);
  }

  retryAfterError(): void {
    this.errorMessage.set(null);
    this.contextLost.set(false);
    this.benchmarkAdapter?.resetContextLoss();
    void this.runBenchmark();
  }

  async runBenchmark(): Promise<void> {
    if (!this.benchmarkAdapter || this.destroyed) {
      return;
    }

    this.running.set(true);
    this.errorMessage.set(null);
    this.progressPercent.set(5);
    this.progressStage.set('terrain');

    const biomeId = this.selectedBiome();
    const mapSize = this.selectedMapSize();
    const qualityPreset = this.selectedQuality();
    const seedNum = this.seedInput();

    try {
      const result = await this.coordinator.generate({
        biomeId,
        seed: createSeedValue(seedNum),
        mapSize,
        chunkSize: 16,
        onProgress: (ev) => {
          if (this.destroyed) return;
          this.progressPercent.set(ev.percent);
          this.progressStage.set(ev.stage);
        },
      });

      if (this.destroyed || !this.benchmarkAdapter) {
        return;
      }

      const measured = this.benchmarkAdapter.runBenchmark(
        {
          biomeId,
          seed: seedNum,
          mapSize,
          qualityPreset,
          frameCount: 24,
        },
        result.world,
        result.chunkMeshes,
        result.elapsedMs,
        result.workerUsed,
      );

      this.metrics.set(measured);
      this.contextLost.set(measured.contextLostObserved);
      this.progressPercent.set(100);
      this.progressStage.set('complete');
    } catch (err) {
      if (!this.destroyed) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!msg.includes('cancelled')) {
          this.errorMessage.set(msg);
        }
      }
    } finally {
      if (!this.destroyed) {
        this.running.set(false);
      }
    }
  }

  async runRapid20xTest(): Promise<void> {
    if (this.destroyed) {
      return;
    }
    this.running.set(true);
    this.errorMessage.set(null);
    this.rapidTestSummary.set(null);

    const biomeId = this.selectedBiome();
    const mapSize = this.selectedMapSize();
    const baseSeed = this.seedInput();
    const promises: Promise<string | null>[] = [];

    for (let i = 0; i < 20; i++) {
      const s = baseSeed + i;
      const p = this.coordinator
        .generate({
          biomeId,
          seed: createSeedValue(s),
          mapSize,
          chunkSize: 16,
        })
        .then((res) => `${s}:${res.world.worldHash}`)
        .catch(() => null);
      promises.push(p);
    }

    const settled = await Promise.all(promises);
    if (this.destroyed) {
      return;
    }

    const resolved = settled.filter((v): v is string => v !== null);
    const finalSeed = baseSeed + 19;
    const latest = resolved[resolved.length - 1] ?? `${finalSeed}:none`;
    this.seedInput.set(finalSeed);
    this.rapidTestSummary.set(
      `20 requests dispatched -> ${resolved.length} completed (final=${latest})`,
    );
    this.running.set(false);
    await this.runBenchmark();
  }

  exportMetricsJson(): void {
    const json = this.exportedJson();
    if (!json) return;

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `benchmark-${this.selectedBiome()}-${this.selectedMapSize()}-${this.selectedQuality()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.show(`Benchmark ${this.selectedMapSize()}x${this.selectedMapSize()}`, 'success');
  }
}
