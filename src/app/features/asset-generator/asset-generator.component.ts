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
import { createSeedValue, vec3 } from '../../game-engine/domain';
import {
  AssetDefinition,
  AssetRecipe,
  STRUCTURE_PRESETS,
  StructureDescriptor,
  StructurePresetId,
  VEGETATION_ROCKS_PRESETS,
  createExtendedProceduralRegistry,
  generateAssetInstanceBatch,
  generateStructureDescriptor,
  generateVillageDemoSet,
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

  protected readonly mode = signal<'flora' | 'structures' | 'village'>('flora');
  protected readonly presets = VEGETATION_ROCKS_PRESETS;
  protected readonly structurePresets = STRUCTURE_PRESETS;
  protected readonly selectedPresetId = signal<string>(VEGETATION_ROCKS_PRESETS[0].id);
  protected readonly selectedStructureId = signal<StructurePresetId>('cabin');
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

  protected readonly generatedStructure = computed<StructureDescriptor | null>(() => {
    if (this.mode() !== 'structures') {
      return null;
    }
    return generateStructureDescriptor(
      this.selectedStructureId(),
      this.activeRecipe(),
      createSeedValue(this.seedInput()),
    );
  });

  protected readonly generatedDefinition = computed<AssetDefinition | null>(() => {
    if (this.mode() === 'structures') {
      return this.generatedStructure()?.definition ?? null;
    }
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

      if (this.mode() === 'village') {
        const village = generateVillageDemoSet(createSeedValue(this.seedInput()));
        this.previewRenderer.setMultiAssetPreview(
          village.map((v) => ({
            definition: v.descriptor.definition,
            instance: {
              instanceId: v.id,
              assetId: v.descriptor.definition.id,
              seed: v.seed,
              position: v.position,
              rotationYRadians: v.rotationYRadians,
              scale: vec3(1, 1, 1),
            },
          })),
        );
        this.metrics.set(this.previewRenderer.getMetrics());
        return;
      }

      const def = this.generatedDefinition();
      if (!def) {
        return;
      }
      const count = this.mode() === 'flora' ? this.instanceCount() : 1;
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

  setMode(nextMode: 'flora' | 'structures' | 'village'): void {
    this.mode.set(nextMode);
    if (nextMode === 'flora') {
      this.selectPreset(this.selectedPresetId());
    } else if (nextMode === 'structures') {
      this.selectStructure(this.selectedStructureId());
    }
  }

  selectPreset(presetId: string): void {
    const found = this.presets.find((p) => p.id === presetId);
    if (!found) {
      return;
    }
    this.selectedPresetId.set(found.id);
    this.activeRecipe.set(found.recipe);
  }

  selectStructure(id: StructurePresetId): void {
    const found = this.structurePresets.find((s) => s.id === id);
    if (!found) {
      return;
    }
    this.selectedStructureId.set(found.id);
    this.activeRecipe.set(found.recipe);
  }

  toggleOpenState(): void {
    const curr = this.activeRecipe().params['open'] ?? 0;
    this.activeRecipe.update((r) => ({
      ...r,
      params: { ...r.params, open: curr >= 0.5 ? 0 : 1 },
    }));
  }

  onSeedChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    this.seedInput.set(Number.isFinite(val) ? Math.trunc(val) : 0);
  }

  onParamChange(key: 'height' | 'radius' | 'width', event: Event): void {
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
    this.mode.set('flora');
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
    if (this.mode() === 'structures') {
      this.selectStructure(this.selectedStructureId());
    } else {
      this.selectPreset(this.selectedPresetId());
    }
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
