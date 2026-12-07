import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { QualityPreset } from '../../core/models/app-settings.model';
import { WorldSessionService } from '../../core/services/world-session.service';
import { createEntityId, createSeedValue, vec3 } from '../../game-engine/domain';
import { BIOME_TERRAIN_PRESETS, CoreBiomeKind } from '../../game-engine/procedural';
import {
  AnimationFrameLoopAdapter,
  RenderMetrics,
  ThreeWorldRendererAdapter,
  getVisualArtProfile,
} from '../../game-engine/rendering';
import { SimulationEngine } from '../../game-engine/simulation';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';

@Component({
  selector: 'app-visual-lab',
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './visual-lab.component.html',
  styleUrl: './visual-lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VisualLabComponent implements AfterViewInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly transloco = inject(TranslocoService);
  private readonly worldSession = inject(WorldSessionService);
  private readonly canvasHost = viewChild.required<ElementRef<HTMLElement>>('visualCanvasHost');
  private activeSeed = 2026;

  private renderer: ThreeWorldRendererAdapter | null = null;
  private engine: SimulationEngine | null = null;
  private loop: AnimationFrameLoopAdapter | null = null;
  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
    { label: 'Visual Lab' },
  ]);

  readonly biomes = BIOME_TERRAIN_PRESETS;
  readonly qualityOptions: readonly QualityPreset[] = ['low', 'medium', 'high'];

  readonly selectedBiome = signal<CoreBiomeKind>('forest');
  readonly selectedQuality = signal<QualityPreset>('medium');
  readonly sunIntensity = signal<number>(1.65);
  readonly hemiIntensity = signal<number>(1.2);
  readonly exposure = signal<number>(1.08);
  readonly fogFar = signal<number>(58);
  readonly metrics = signal<RenderMetrics>({
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    activeEntities: 0,
    webglSupported: true,
    contextLost: false,
  });

  ngAfterViewInit(): void {
    const qp = this.route.snapshot.queryParamMap;
    const qpSeed = Number(qp.get('seed'));
    if (Number.isFinite(qpSeed) && qp.get('seed') !== null) {
      this.activeSeed = Math.trunc(qpSeed);
    }
    const qpBiome = qp.get('biome') as CoreBiomeKind | null;
    if (qpBiome && this.biomes.some((b) => b.kind === qpBiome)) {
      this.selectedBiome.set(qpBiome);
    }

    const seed = createSeedValue(this.activeSeed);
    const engine = new SimulationEngine({ seed });
    const renderer = new ThreeWorldRendererAdapter(this.canvasHost().nativeElement, {
      qualityPreset: this.selectedQuality(),
      debugHelpers: false,
    });

    this.engine = engine;
    this.renderer = renderer;
    this.loadBiomeScene(this.selectedBiome());

    const loop = new AnimationFrameLoopAdapter();
    this.loop = loop;
    loop.start((dt) => {
      const res = engine.step(dt);
      renderer.render(res.snapshot);
    });

    this.timerId = setInterval(() => {
      if (this.renderer) {
        this.metrics.set(this.renderer.getMetrics());
      }
    }, 350);
  }

  ngOnDestroy(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.loop?.dispose();
    this.renderer?.dispose();
  }

  selectBiome(kind: CoreBiomeKind): void {
    this.selectedBiome.set(kind);
    this.resetProfileToBiome(kind);
    this.loadBiomeScene(kind);
  }

  resetProfileToBiome(kind: CoreBiomeKind = this.selectedBiome()): void {
    const profile = getVisualArtProfile(kind);
    this.sunIntensity.set(profile.sunIntensity);
    this.hemiIntensity.set(profile.hemiIntensity);
    this.exposure.set(profile.exposure);
    this.fogFar.set(profile.fogFar);
    this.applyCurrentProfile();
  }

  selectQuality(preset: QualityPreset): void {
    this.selectedQuality.set(preset);
    this.renderer?.setQualityPreset(preset);
  }

  onSunChange(event: Event): void {
    const v = Number((event.target as HTMLInputElement).value);
    this.sunIntensity.set(v);
    this.applyCurrentProfile();
  }

  onHemiChange(event: Event): void {
    const v = Number((event.target as HTMLInputElement).value);
    this.hemiIntensity.set(v);
    this.applyCurrentProfile();
  }

  onExposureChange(event: Event): void {
    const v = Number((event.target as HTMLInputElement).value);
    this.exposure.set(v);
    this.applyCurrentProfile();
  }

  onFogFarChange(event: Event): void {
    const v = Number((event.target as HTMLInputElement).value);
    this.fogFar.set(v);
    this.applyCurrentProfile();
  }

  private applyCurrentProfile(): void {
    this.renderer?.applyVisualProfile({
      sunIntensity: this.sunIntensity(),
      hemiIntensity: this.hemiIntensity(),
      exposure: this.exposure(),
      fogFar: this.fogFar(),
    });
  }

  private loadBiomeScene(kind: CoreBiomeKind): void {
    if (!this.renderer || !this.engine) return;
    const snapshot = this.worldSession.generateSync(kind, this.activeSeed, 'default', true);
    const world = snapshot.descriptor;
    this.renderer.mountWorldSnapshot(snapshot);
    this.applyCurrentProfile();

    const spawn = world.pois[0]?.position ?? vec3(0, 0, 0);
    this.engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('player-1'),
      tag: 'player',
      position: spawn,
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });
    this.engine.runTicks(1);
  }
}
