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
  AssetDefinition,
  AssetRecipe,
  VEGETATION_ROCKS_PRESETS,
  createExtendedProceduralRegistry,
  generateAssetInstanceBatch,
} from '../../game-engine/procedural';
import { AssetPreviewMetrics, AssetPreviewRendererAdapter } from '../../game-engine/rendering';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-asset-generator',
  standalone: true,
  imports: [TranslocoPipe, BreadcrumbsComponent, StatePanelComponent],
  templateUrl: './asset-generator.component.html',
  styleUrl: './asset-generator.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssetGeneratorComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly toastService = inject(ToastService);

  private readonly previewHost = viewChild.required<ElementRef<HTMLElement>>('previewHost');
  private readonly registry = createExtendedProceduralRegistry();
  private previewRenderer: AssetPreviewRendererAdapter | null = null;
  private readonly viewReady = signal(false);

  protected readonly presets = VEGETATION_ROCKS_PRESETS;
  protected readonly selectedPresetId = signal<string>(VEGETATION_ROCKS_PRESETS[0].id);
  protected readonly activeRecipe = signal<AssetRecipe>(VEGETATION_ROCKS_PRESETS[0].recipe);
  protected readonly seedInput = signal<number>(303);
  protected readonly instanceCount = signal<number>(1);
  protected readonly showHelpers = signal<boolean>(true);
  protected readonly exportedJson = signal<string>('');
  protected readonly webglSupported = signal<boolean>(true);
  protected readonly metrics = signal<AssetPreviewMetrics>({
    drawCalls: 0,
    triangles: 0,
    instances: 0,
    webglSupported: true,
  });

  protected readonly generatedDefinition = computed<AssetDefinition | null>(() => {
    const res = this.registry.generateAsset(this.activeRecipe(), createSeedValue(this.seedInput()));
    return res.ok && res.definition ? res.definition : null;
  });

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
      { label: this.transloco.translate('assetGen.heading') },
    ];
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.previewRenderer?.dispose();
      this.previewRenderer = null;
    });

    effect(() => {
      if (!this.viewReady() || !this.previewRenderer) {
        return;
      }
      const def = this.generatedDefinition();
      if (!def) {
        return;
      }
      const count = this.instanceCount();
      const instances =
        count > 1
          ? generateAssetInstanceBatch(def.recipe, createSeedValue(this.seedInput()), count, {
              minX: -12,
              minY: -12,
              maxX: 12,
              maxY: 12,
            })
          : undefined;

      this.previewRenderer.setPreview(def, instances);
      this.previewRenderer.setHelpersVisible(this.showHelpers());
      this.metrics.set(this.previewRenderer.getMetrics());
    });
  }

  ngAfterViewInit(): void {
    const renderer = new AssetPreviewRendererAdapter(this.previewHost().nativeElement);
    this.previewRenderer = renderer;
    this.webglSupported.set(renderer.isWebGLSupported());
    this.viewReady.set(true);
  }

  selectPreset(presetId: string): void {
    const found = this.presets.find((p) => p.id === presetId);
    if (!found) {
      return;
    }
    this.selectedPresetId.set(found.id);
    this.activeRecipe.set(found.recipe);
  }

  onSeedChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.seedInput.set(Number.isFinite(val) ? Math.trunc(val) : 0);
  }

  onParamChange(key: 'height' | 'radius', event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(val) || val <= 0) {
      return;
    }
    this.activeRecipe.update((r) => ({
      ...r,
      params: { ...r.params, [key]: val },
    }));
  }

  onCountChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.instanceCount.set(Math.max(1, Math.min(600, Math.trunc(val))));
    }
  }

  setStress520(): void {
    this.instanceCount.set(520);
  }

  toggleHelpers(): void {
    this.showHelpers.update((v) => !v);
  }

  rotateLeft(): void {
    this.previewRenderer?.rotateAzimuth(-Math.PI / 6);
  }

  zoomIn(): void {
    if (this.previewRenderer) {
      this.previewRenderer.setZoom(this.previewRenderer.getZoom() * 1.2);
    }
  }

  zoomOut(): void {
    if (this.previewRenderer) {
      this.previewRenderer.setZoom(this.previewRenderer.getZoom() * 0.85);
    }
  }

  resetRecipe(): void {
    this.selectPreset(this.selectedPresetId());
    this.seedInput.set(303);
    this.instanceCount.set(1);
    this.exportedJson.set('');
  }

  exportJson(): void {
    const def = this.generatedDefinition();
    if (!def) {
      return;
    }
    this.exportedJson.set(JSON.stringify(def.recipe, null, 2));
    this.toastService.show(`${def.id} JSON`, 'info', 2500);
  }
}
