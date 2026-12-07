import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { PokemonAssetResolverService } from '../../core/services/pokemon-asset-resolver.service';
import { WorldSessionService } from '../../core/services/world-session.service';
import { ProceduralAudioAdapter } from '../../game-engine/audio';
import { createEntityId, vec3 } from '../../game-engine/domain';
import {
  InputController,
  resolveVirtualJoystickVector,
  shouldIgnoreGameKeyEvent,
} from '../../game-engine/input';
import { BIOME_TERRAIN_PRESETS, WorldDescriptor } from '../../game-engine/procedural';
import {
  AnimationFrameLoopAdapter,
  ProceduralVfxPool,
  RenderMetrics,
  ThreeWorldRendererAdapter,
} from '../../game-engine/rendering';
import {
  ClickToMoveState,
  SimulationEngine,
  computeClickToMoveStep,
  createClickToMovePlan,
  isCircleWalkable,
  sampleTerrainHeight,
} from '../../game-engine/simulation';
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
  private readonly route = inject(ActivatedRoute);
  private readonly preferences = inject(AppPreferencesService);
  private readonly worldSession = inject(WorldSessionService);
  protected readonly resolver = inject(PokemonAssetResolverService);
  private readonly canvasSlot = viewChild.required<ElementRef<HTMLElement>>('canvasSlot');

  protected readonly showDiagnostics = signal(
    this.route.snapshot.queryParamMap.get('debug') === '1',
  );

  private engine: SimulationEngine | null = null;
  private renderer: ThreeWorldRendererAdapter | null = null;
  private loop: AnimationFrameLoopAdapter | null = null;
  private metricsTimerId: ReturnType<typeof setInterval> | null = null;
  private readonly inputController = new InputController();
  private joystickPointerId: number | null = null;
  private joystickOrigin = { x: 0, y: 0 };
  protected readonly joystickKnobTransform = signal('translate(0px, 0px)');
  private readonly audio = new ProceduralAudioAdapter();
  private readonly vfxPool = new ProceduralVfxPool(64);
  private worldDescriptor: WorldDescriptor | null = null;
  private solidBlockedTiles = new Set<number>();
  private clickMoveState: ClickToMoveState | null = null;

  protected readonly webglSupported = signal(true);
  protected readonly paused = signal(false);
  protected readonly debugGrid = signal(false);
  protected readonly pickedTile = signal<string | null>(null);
  protected readonly selectedStarterDexId = signal<number>(1);
  protected readonly starterConfirmed = signal<boolean>(false);
  protected readonly assetDiagnostic = signal<string | null>(null);
  protected readonly activeStarterHud = computed(() => {
    const bundle = this.resolver.resolvePokemon(this.selectedStarterDexId(), false);
    const sp = bundle?.species;
    return {
      name: sp?.name ?? 'Starter',
      portrait: bundle?.activeForm?.portraitPath ?? null,
      hp: sp ? sp.baseStats.hp + 15 : 40,
      maxHp: sp ? sp.baseStats.hp + 15 : 40,
      level: 5,
    };
  });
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
      this.audio.dispose();
      this.engine = null;
    });
  }

  ngAfterViewInit(): void {
    const container = this.canvasSlot().nativeElement;
    const qp = this.route.snapshot.queryParamMap;
    const qpSeed = Number(qp.get('seed'));
    const rawSeed = Number.isFinite(qpSeed) && qp.get('seed') !== null ? Math.trunc(qpSeed) : 2026;
    const biomeParam = qp.get('biome') ?? BIOME_TERRAIN_PRESETS[0].id;
    const isPreview = qp.get('preview') === '1';

    const snapshot = this.worldSession.generateSync(biomeParam, rawSeed, 'default', isPreview);
    const seed = snapshot.seed;
    const composed = snapshot.descriptor;
    this.worldDescriptor = composed;
    this.solidBlockedTiles = new Set(
      composed.placements
        .filter((p) => p.solid)
        .map((p) => p.tileZ * composed.grid.width + p.tileX),
    );

    const engine = new SimulationEngine({ seed });
    this.spawnForestObstacles(engine, composed);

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

    renderer.mountWorldSnapshot(snapshot);

    const loop = new AnimationFrameLoopAdapter();
    this.loop = loop;

    const initial = engine.step(0);
    renderer.render(initial.snapshot);

    loop.start((dt) => {
      this.updateNavigationAndGrounding(engine);
      this.vfxPool.step(dt);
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
    this.audio.unlockFromGesture();
    this.audio.setMixer({
      masterVolume: this.preferences.masterVolume() / 100,
      sfxVolume: 0.85,
      ambientVolume: 0.5,
      muted: false,
    });
    this.vfxPool.setReducedMotion(this.preferences.reducedMotion());
    this.renderer?.setReducedMotion(this.preferences.reducedMotion());
    this.audio.playSfx('ui-click');
    this.renderer?.setPlayerSpriteForm(bundle.activeForm, this.selectedStarterDexId());
    this.starterConfirmed.set(true);
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const targetTag = (event.target as HTMLElement | null)?.tagName;
    if (!this.starterConfirmed() || shouldIgnoreGameKeyEvent(targetTag)) {
      return;
    }
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      if (key.startsWith('arrow')) {
        event.preventDefault();
      }
      this.clickMoveState = null;
      this.inputController.setKeyDown(key);
      this.applyMovementVelocity();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    if (this.inputController.setKeyUp(key)) {
      this.applyMovementVelocity();
    }
  }

  @HostListener('window:blur')
  onWindowBlur(): void {
    this.clearInputsAndStop();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (typeof document !== 'undefined' && document.hidden) {
      this.clearInputsAndStop();
    }
  }

  onJoystickPointerDown(event: PointerEvent): void {
    if (!this.starterConfirmed() || this.paused()) {
      return;
    }
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    target.setPointerCapture?.(event.pointerId);
    const rect = target.getBoundingClientRect();
    this.joystickPointerId = event.pointerId;
    this.joystickOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    this.clickMoveState = null;
    this.updateJoystickFromPointer(event.clientX, event.clientY);
  }

  onJoystickPointerMove(event: PointerEvent): void {
    if (this.joystickPointerId !== event.pointerId) {
      return;
    }
    event.stopPropagation();
    this.updateJoystickFromPointer(event.clientX, event.clientY);
  }

  onJoystickPointerUp(event: PointerEvent): void {
    if (this.joystickPointerId !== event.pointerId) {
      return;
    }
    event.stopPropagation();
    this.joystickPointerId = null;
    this.joystickKnobTransform.set('translate(0px, 0px)');
    this.inputController.setJoystickVector({ x: 0, z: 0 });
    this.applyMovementVelocity();
  }

  private updateJoystickFromPointer(clientX: number, clientY: number): void {
    const maxRadius = 36;
    const dx = clientX - this.joystickOrigin.x;
    const dy = clientY - this.joystickOrigin.y;
    const dist = Math.hypot(dx, dy);
    const clampedDist = Math.min(maxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0 ? Math.cos(angle) * clampedDist : 0;
    const ky = dist > 0 ? Math.sin(angle) * clampedDist : 0;
    this.joystickKnobTransform.set(`translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`);
    this.inputController.setJoystickVector(resolveVirtualJoystickVector(dx, dy, maxRadius));
    this.applyMovementVelocity();
  }

  private clearInputsAndStop(): void {
    this.joystickPointerId = null;
    this.joystickKnobTransform.set('translate(0px, 0px)');
    this.inputController.clearAll();
    this.clickMoveState = null;
    this.engine?.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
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
      this.clearInputsAndStop();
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

    if (this.worldDescriptor) {
      const plan = createClickToMovePlan(
        player.transform.position.x,
        player.transform.position.z,
        picked.worldPoint.x,
        picked.worldPoint.z,
        this.worldDescriptor.grid,
        this.solidBlockedTiles,
      );
      if (plan) {
        this.clickMoveState = plan;
        return;
      }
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

  private applyMovementVelocity(): void {
    if (!this.engine) {
      return;
    }
    const dir = this.inputController.getMovementVector();
    if (dir.x === 0 && dir.z === 0) {
      this.engine.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
      return;
    }

    const speed = 3.4;
    this.engine.enqueueCommand({
      type: 'move',
      entityId: createEntityId('player-1'),
      velocity: vec3(dir.x * speed, 0, dir.z * speed),
    });
  }

  private updateNavigationAndGrounding(engine: SimulationEngine): void {
    const world = this.worldDescriptor;
    const player = engine.getWorldState().entities['player-1'];
    if (!world || !player) {
      return;
    }

    if (this.clickMoveState && !this.inputController.hasActiveInput()) {
      const step = computeClickToMoveStep(
        player.transform.position.x,
        player.transform.position.z,
        this.clickMoveState,
        3.2,
        world.grid,
        this.solidBlockedTiles,
      );
      this.clickMoveState = step.nextState;
      if (step.nextState) {
        engine.enqueueCommand({
          type: 'move',
          entityId: createEntityId('player-1'),
          velocity: vec3(step.vx, 0, step.vz),
        });
      } else {
        engine.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
      }
    }

    // Keep player grounded & prevent stepping into unwalkable/water tiles
    const pos = player.transform.position;
    const vel = player.velocity;
    const nextX = pos.x + vel.x * 0.016;
    const nextZ = pos.z + vel.z * 0.016;
    if (
      (vel.x !== 0 || vel.z !== 0) &&
      !isCircleWalkable(nextX, nextZ, 0.35, world.grid, this.solidBlockedTiles)
    ) {
      const slideX = isCircleWalkable(nextX, pos.z, 0.35, world.grid, this.solidBlockedTiles);
      const slideZ = isCircleWalkable(pos.x, nextZ, 0.35, world.grid, this.solidBlockedTiles);
      engine.enqueueCommand({
        type: 'move',
        entityId: createEntityId('player-1'),
        velocity: vec3(slideX ? vel.x : 0, 0, slideZ ? vel.z : 0),
      });
    }
    sampleTerrainHeight(pos.x, pos.z, world.grid);
  }

  private spawnForestObstacles(engine: SimulationEngine, world: WorldDescriptor): void {
    const spawnPoi = world.pois[0];
    const spawnPos = spawnPoi ? spawnPoi.position : vec3(0, 0, 0);
    const groundY = sampleTerrainHeight(spawnPos.x, spawnPos.z, world.grid);
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('player-1'),
      tag: 'player',
      position: vec3(spawnPos.x, groundY, spawnPos.z),
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });
    engine.runTicks(1);
  }
}
