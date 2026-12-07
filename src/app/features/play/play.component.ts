import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { PokemonAssetResolverService } from '../../core/services/pokemon-asset-resolver.service';
import { createEntityId, createSeedValue, vec3 } from '../../game-engine/domain';
import {
  AnimationFrameLoopAdapter,
  RenderMetrics,
  ThreeWorldRendererAdapter,
} from '../../game-engine/rendering';
import { SimulationEngine } from '../../game-engine/simulation';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';

@Component({
  selector: 'app-play',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, AppIconComponent, StatePanelComponent],
  templateUrl: './play.component.html',
  styleUrl: './play.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly preferences = inject(AppPreferencesService);
  protected readonly resolver = inject(PokemonAssetResolverService);
  private readonly canvasSlot = viewChild.required<ElementRef<HTMLElement>>('canvasSlot');

  private engine: SimulationEngine | null = null;
  private renderer: ThreeWorldRendererAdapter | null = null;
  private loop: AnimationFrameLoopAdapter | null = null;
  private metricsTimerId: ReturnType<typeof setInterval> | null = null;
  private readonly pressedKeys = new Set<string>();

  protected readonly webglSupported = signal(true);
  protected readonly paused = signal(false);
  protected readonly debugGrid = signal(false);
  protected readonly pickedTile = signal<string | null>(null);
  protected readonly selectedStarterDexId = signal<number>(1);
  protected readonly starterConfirmed = signal<boolean>(false);
  protected readonly assetDiagnostic = signal<string | null>(null);
  protected readonly metrics = signal<RenderMetrics>({
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    activeEntities: 0,
    webglSupported: true,
    contextLost: false,
  });

  constructor() {
    void this.resolver.ensureLoaded();

    this.destroyRef.onDestroy(() => {
      if (this.metricsTimerId !== null) {
        clearInterval(this.metricsTimerId);
        this.metricsTimerId = null;
      }
      this.loop?.dispose();
      this.loop = null;
      this.renderer?.dispose();
      this.renderer = null;
      this.engine = null;
    });
  }

  ngAfterViewInit(): void {
    const container = this.canvasSlot().nativeElement;
    const seed = createSeedValue(2026);
    const engine = new SimulationEngine({ seed });
    this.spawnForestObstacles(engine);

    const renderer = new ThreeWorldRendererAdapter(container, {
      qualityPreset: this.preferences.qualityPreset(),
      debugHelpers: this.debugGrid(),
    });

    this.engine = engine;
    this.renderer = renderer;

    if (!renderer.isWebGLSupported()) {
      this.webglSupported.set(false);
      return;
    }

    renderer.mountProceduralForest(seed);

    const loop = new AnimationFrameLoopAdapter();
    this.loop = loop;

    const initial = engine.step(0);
    renderer.render(initial.snapshot);

    loop.start((dt) => {
      const result = engine.step(dt);
      renderer.render(result.snapshot);
    });

    this.metricsTimerId = setInterval(() => {
      this.metrics.set(renderer.getMetrics());
    }, 500);
  }

  selectStarter(dexId: number): void {
    this.selectedStarterDexId.set(dexId);
  }

  confirmStarter(): void {
    const bundle = this.resolver.resolvePokemon(this.selectedStarterDexId(), false);
    if (!bundle || !bundle.activeForm) {
      this.assetDiagnostic.set(
        bundle?.diagnostic ??
          `Starter sprite unavailable for dexId ${this.selectedStarterDexId()}.`,
      );
      return;
    }

    this.assetDiagnostic.set(null);
    this.renderer?.setPlayerSpriteForm(bundle.activeForm);
    this.starterConfirmed.set(true);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (!this.starterConfirmed()) {
      return;
    }
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      this.pressedKeys.add(key);
      this.applyKeyboardVelocity();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    if (this.pressedKeys.delete(key)) {
      this.applyKeyboardVelocity();
    }
  }

  zoomIn(): void {
    if (!this.renderer) {
      return;
    }
    this.renderer.setZoom(this.renderer.getZoom() * 1.15);
  }

  zoomOut(): void {
    if (!this.renderer) {
      return;
    }
    this.renderer.setZoom(this.renderer.getZoom() * 0.85);
  }

  toggleDebugGrid(): void {
    const next = !this.debugGrid();
    this.debugGrid.set(next);
    this.renderer?.setDebugHelpersVisible(next);
  }

  togglePause(): void {
    if (!this.engine) {
      return;
    }
    if (this.paused()) {
      this.engine.resume();
      this.paused.set(false);
    } else {
      this.engine.pause();
      this.paused.set(true);
    }
  }

  onCanvasPointerDown(event: PointerEvent): void {
    if (!this.renderer || !this.engine || !this.starterConfirmed()) {
      return;
    }
    const picked = this.renderer.pickGroundPoint(event.clientX, event.clientY);
    if (!picked) {
      return;
    }
    this.pickedTile.set(`(${picked.gridCoord.tileX}, ${picked.gridCoord.tileZ})`);

    const player = this.engine.getWorldState().entities['player-1'];
    if (!player) {
      return;
    }
    const dx = picked.worldPoint.x - player.transform.position.x;
    const dz = picked.worldPoint.z - player.transform.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.1) {
      const speed = 3.2;
      this.engine.enqueueCommand({
        type: 'move',
        entityId: createEntityId('player-1'),
        velocity: vec3((dx / dist) * speed, 0, (dz / dist) * speed),
      });
    }
  }

  getStarterPortrait(dexId: number): string | null {
    return this.resolver.resolvePokemon(dexId)?.activeForm?.portraitPath ?? null;
  }

  private applyKeyboardVelocity(): void {
    if (!this.engine) {
      return;
    }
    let vx = 0;
    let vz = 0;
    if (this.pressedKeys.has('w') || this.pressedKeys.has('arrowup')) vz -= 1;
    if (this.pressedKeys.has('s') || this.pressedKeys.has('arrowdown')) vz += 1;
    if (this.pressedKeys.has('a') || this.pressedKeys.has('arrowleft')) vx -= 1;
    if (this.pressedKeys.has('d') || this.pressedKeys.has('arrowright')) vx += 1;

    const len = Math.hypot(vx, vz);
    if (len === 0) {
      this.engine.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
      return;
    }

    const speed = 3.4;
    this.engine.enqueueCommand({
      type: 'move',
      entityId: createEntityId('player-1'),
      velocity: vec3((vx / len) * speed, 0, (vz / len) * speed),
    });
  }

  private spawnForestObstacles(engine: SimulationEngine): void {
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('player-1'),
      tag: 'player',
      position: vec3(0, 0, 0),
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('prop-1'),
      tag: 'prop',
      position: vec3(-3, 0, -2),
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });
    engine.runTicks(1);
  }
}
