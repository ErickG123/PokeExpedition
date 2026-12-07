import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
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
  private readonly canvasSlot = viewChild.required<ElementRef<HTMLElement>>('canvasSlot');

  private engine: SimulationEngine | null = null;
  private renderer: ThreeWorldRendererAdapter | null = null;
  private loop: AnimationFrameLoopAdapter | null = null;
  private metricsTimerId: ReturnType<typeof setInterval> | null = null;

  protected readonly webglSupported = signal(true);
  protected readonly paused = signal(false);
  protected readonly debugGrid = signal(true);
  protected readonly pickedTile = signal<string | null>(null);
  protected readonly metrics = signal<RenderMetrics>({
    fps: 0,
    drawCalls: 0,
    triangles: 0,
    activeEntities: 0,
    webglSupported: true,
    contextLost: false,
  });

  constructor() {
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
    const engine = new SimulationEngine({ seed: createSeedValue(2026) });
    this.spawnInitialEntities(engine);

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

    const loop = new AnimationFrameLoopAdapter();
    this.loop = loop;

    // Initial snapshot render
    const initial = engine.step(0);
    renderer.render(initial.snapshot);

    loop.start((dt) => {
      const result = engine.step(dt);
      renderer.render(result.snapshot);
    });

    // Throttled UI metrics update (2 Hz) so Angular Signals never update at 60Hz
    this.metricsTimerId = setInterval(() => {
      this.metrics.set(renderer.getMetrics());
    }, 500);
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
    if (!this.renderer || !this.engine) {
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
      const speed = 3.0;
      this.engine.enqueueCommand({
        type: 'move',
        entityId: createEntityId('player-1'),
        velocity: vec3((dx / dist) * speed, 0, (dz / dist) * speed),
      });
    }
  }

  private spawnInitialEntities(engine: SimulationEngine): void {
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('player-1'),
      tag: 'player',
      position: vec3(0, 0, 0),
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('creature-1'),
      tag: 'creature',
      position: vec3(2.5, 0, -1.5),
      collider: { shape: { kind: 'circle', radius: 0.4 }, solid: true },
    });
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('prop-1'),
      tag: 'prop',
      position: vec3(-2.5, 0, 1.5),
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });
    engine.runTicks(1);
  }
}
