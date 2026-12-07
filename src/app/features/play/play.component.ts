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
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { GameplaySessionService } from '../../core/services/gameplay-session.service';
import { PokemonAssetResolverService } from '../../core/services/pokemon-asset-resolver.service';
import { WorldSessionService } from '../../core/services/world-session.service';
import { ProceduralAudioAdapter } from '../../game-engine/audio';
import {
  CaptureBallKind,
  PokemonMoveRecord,
  createDerivedRandomStream,
  createEntityId,
  vec3,
} from '../../game-engine/domain';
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
  AutoCombatMode,
  ClickToMoveState,
  CombatActorState,
  CuratedMoveSpec,
  PartyFormationMode,
  PartyFormationState,
  SimulationEngine,
  WildActorState,
  WorldCircleCollider,
  buildWorldCircleColliders,
  computeClickToMoveStep,
  computeCombatDamage,
  createClickToMovePlan,
  getEncounterTableForBiome,
  resolveEntityCircleMovement,
  resolveSpeciesMoveset,
  sampleTerrainHeight,
  setPartyFormationMode,
  spawnWildEntitiesForWorld,
  stepPartyFormation,
  stepWildAiActors,
  stepWildEcosystemRespawn,
  swapPartyLeader,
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
  private readonly router = inject(Router);
  private readonly preferences = inject(AppPreferencesService);
  private readonly gameplaySession = inject(GameplaySessionService);
  private readonly worldSession = inject(WorldSessionService);
  protected readonly resolver = inject(PokemonAssetResolverService);
  protected readonly isPreviewSession = signal(
    this.route.snapshot.queryParamMap.get('preview') === '1',
  );
  protected readonly pokeballs = computed(() => this.gameplaySession.state().pokeballs);
  protected readonly guildGold = computed(() => this.gameplaySession.state().guild.gold);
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
  private circleColliders: readonly WorldCircleCollider[] = [];
  private clickMoveState: ClickToMoveState | null = null;
  private moveCatalog: readonly PokemonMoveRecord[] = [];
  private wildTick = 0;
  private leaderYawRadians = 0;

  protected readonly webglSupported = signal(true);
  protected readonly paused = signal(false);
  protected readonly debugGrid = signal(false);
  protected readonly pickedTile = signal<string | null>(null);
  protected readonly selectedStarterDexId = signal<number>(1);
  protected readonly starterConfirmed = signal<boolean>(false);
  protected readonly assetDiagnostic = signal<string | null>(null);

  // BUG-001 & BUG-002: Wild Pokémon, Target Selection, Moveset & Progression Signals
  protected readonly wildActors = signal<readonly WildActorState[]>([]);
  protected readonly selectedTargetId = signal<string | null>(null);
  protected readonly equippedMoves = signal<readonly CuratedMoveSpec[]>([]);
  protected readonly moveCooldowns = signal<readonly number[]>([0, 0, 0, 0]);
  protected readonly combatFeedback = signal<string | null>(null);
  protected readonly playerXp = signal<number>(0);
  protected readonly defeatedCount = signal<number>(0);
  protected readonly partyFormation = signal<PartyFormationState | null>(null);
  protected readonly autoCombatMode = signal<AutoCombatMode>('off');
  protected readonly selectedBallKind = signal<CaptureBallKind>('pokeball');

  protected readonly selectedTarget = computed(() => {
    const id = this.selectedTargetId();
    if (!id) return null;
    const actor = this.wildActors().find((w) => w.id === id && w.state !== 'dead');
    if (!actor) return null;
    const bundle = this.resolver.resolvePokemon(actor.dexId, false);
    return {
      ...actor,
      name: bundle?.species.name ?? `Pokémon #${actor.dexId}`,
      portrait: bundle?.activeForm?.portraitPath ?? null,
    };
  });

  protected readonly activeStarterHud = computed(() => {
    const bundle = this.resolver.resolvePokemon(this.selectedStarterDexId(), false);
    const sp = bundle?.species;
    const level = 5 + Math.floor(this.playerXp() / 50);
    return {
      name: sp?.name ?? 'Starter',
      portrait: bundle?.activeForm?.portraitPath ?? null,
      hp: sp ? sp.baseStats.hp + 15 + (level - 5) * 3 : 40,
      maxHp: sp ? sp.baseStats.hp + 15 + (level - 5) * 3 : 40,
      level,
      xp: this.playerXp(),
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
    void this.loadMovesCatalog();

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

  private async loadMovesCatalog(): Promise<void> {
    try {
      const res = await fetch('game-data/moves/moves.json');
      if (res.ok) {
        this.moveCatalog = (await res.json()) as PokemonMoveRecord[];
      }
    } catch {
      this.moveCatalog = [];
    }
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
    this.circleColliders = buildWorldCircleColliders(composed);
    this.solidBlockedTiles = new Set(
      composed.placements
        .filter((p) => p.solid)
        .map((p) => p.tileZ * composed.grid.width + p.tileX),
    );

    const engine = new SimulationEngine({ seed });
    this.spawnPlayerAndWildEntities(engine, composed);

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
      if (!this.paused()) {
        this.updateNavigationAndGrounding(engine, dt);
        this.stepPartyFollowers(engine, dt);
        this.stepWildEntities(engine, dt);
        this.tickMoveCooldowns(dt);
        this.stepAutoCombat();
        this.vfxPool.step(dt);
      }
      const result = engine.step(this.paused() ? 0 : dt);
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

    // BUG-002: Equip starter moveset from PokéAPI selectedMoves
    const moves = resolveSpeciesMoveset(bundle.species, this.moveCatalog);
    this.equippedMoves.set(moves);
    this.moveCooldowns.set([0, 0, 0, 0]);

    // BUG-001: Attach real PMD sprites to spawned wild Pokémon
    this.attachWildSprites();
    if (!this.isPreviewSession() && this.worldDescriptor) {
      if (!this.gameplaySession.state().initialized) {
        void this.gameplaySession.startNewGameWithStarter(
          bundle.species,
          this.worldDescriptor.seed,
          this.worldDescriptor.biomeId,
          this.worldDescriptor.worldHash,
        );
      }
    }
    this.initializePartyFormation();
    this.starterConfirmed.set(true);
  }

  cyclePartyFormation(): void {
    const current = this.partyFormation();
    if (!current) return;
    const order: readonly PartyFormationMode[] = ['triangle', 'line', 'free', 'defensive'];
    const idx = order.indexOf(current.formationMode ?? 'triangle');
    const nextMode = order[(idx + 1) % order.length];
    this.partyFormation.set(setPartyFormationMode(current, nextMode));
    this.audio.playSfx('ui-click');
  }

  cycleAutoCombat(): void {
    const order: readonly AutoCombatMode[] = ['off', 'auto_attack', 'auto_skills'];
    const idx = order.indexOf(this.autoCombatMode());
    const next = order[(idx + 1) % order.length];
    this.autoCombatMode.set(next);
    this.audio.playSfx('ui-click');
  }

  cycleBallKind(): void {
    const order: readonly CaptureBallKind[] = ['pokeball', 'greatball', 'ultraball'];
    const idx = order.indexOf(this.selectedBallKind());
    this.selectedBallKind.set(order[(idx + 1) % order.length]);
    this.audio.playSfx('ui-click');
  }

  private stepAutoCombat(): void {
    const mode = this.autoCombatMode();
    if (mode === 'off' || !this.starterConfirmed() || this.paused() || !this.engine) return;
    const targetId = this.selectedTargetId() ?? this.findClosestWildId();
    if (!targetId) return;
    const target = this.wildActors().find((w) => w.id === targetId && w.state !== 'dead');
    const player = this.engine.getWorldState().entities['player-1'];
    if (!target || !player) return;

    const dist = Math.hypot(
      target.position.x - player.transform.position.x,
      target.position.z - player.transform.position.z,
    );
    const moves = this.equippedMoves();
    const cds = this.moveCooldowns();
    const maxSlot = mode === 'auto_attack' ? 1 : moves.length;
    for (let i = 0; i < maxSlot; i++) {
      const m = moves[i];
      if (m && (cds[i] ?? 0) <= 0 && dist <= m.range) {
        this.selectTarget(target.id);
        this.useMoveSlot(i);
        break;
      }
    }
  }

  swapLeader(slotIndex: 0 | 1 | 2): void {
    const current = this.partyFormation();
    if (!current || slotIndex >= current.members.length || slotIndex === current.leaderIndex) {
      return;
    }
    const nextParty = swapPartyLeader(current, slotIndex);
    this.partyFormation.set(nextParty);
    const newLeader = nextParty.members[nextParty.leaderIndex];
    if (!newLeader) return;

    this.selectedStarterDexId.set(newLeader.dexId);
    const bundle = this.resolver.resolvePokemon(newLeader.dexId, false);
    if (bundle?.activeForm) {
      this.renderer?.setPlayerSpriteForm(bundle.activeForm, newLeader.dexId);
      const moves = resolveSpeciesMoveset(bundle.species, this.moveCatalog);
      this.equippedMoves.set(moves);
    }
    this.syncFollowerSprites(nextParty);
    this.audio.playSfx('ui-click');
  }

  private initializePartyFormation(): void {
    const engine = this.engine;
    const player = engine?.getWorldState().entities['player-1'];
    if (!engine || !player) return;

    const collection = this.gameplaySession.state().collection;
    const sessionParty = collection.activePartyIds
      .map((id) => collection.roster.find((entry) => entry.instanceId === id))
      .filter((entry): entry is NonNullable<typeof entry> => entry !== undefined);
    const leaderPos = player.transform.position;
    const members =
      sessionParty.length > 0
        ? sessionParty.slice(0, 3).map((p, idx) => ({
            slotIndex: idx as 0 | 1 | 2,
            entityId: idx === 0 ? 'player-1' : `party-follower-${idx}`,
            dexId: p.dexId,
            level: p.level,
            hp: p.hp,
            maxHp: p.maxHp,
            position:
              idx === 0 ? leaderPos : vec3(leaderPos.x - idx * 1.2, leaderPos.y, leaderPos.z - 1.2),
            stuckTicks: 0,
          }))
        : [
            {
              slotIndex: 0 as const,
              entityId: 'player-1',
              dexId: this.selectedStarterDexId(),
              level: 5,
              hp: 40,
              maxHp: 40,
              position: leaderPos,
              stuckTicks: 0,
            },
          ];

    const formation: PartyFormationState = {
      leaderIndex: 0,
      formationMode: 'triangle',
      members,
    };
    this.partyFormation.set(formation);

    for (const member of members) {
      if (member.slotIndex === formation.leaderIndex) continue;
      engine.enqueueCommand({
        type: 'spawn-test-entity',
        entityId: createEntityId(member.entityId),
        tag: 'creature',
        position: member.position,
        collider: { shape: { kind: 'circle', radius: 0.3 }, solid: false },
      });
    }
    this.syncFollowerSprites(formation);
  }

  private syncFollowerSprites(party: PartyFormationState): void {
    for (const member of party.members) {
      if (member.slotIndex === party.leaderIndex) continue;
      const bundle = this.resolver.resolvePokemon(member.dexId, false);
      if (bundle?.activeForm) {
        this.renderer?.setWildSpriteForm(member.entityId, bundle.activeForm, member.dexId);
      }
    }
  }

  private attachWildSprites(): void {
    const actors = this.wildActors();
    for (const actor of actors) {
      const bundle = this.resolver.resolvePokemon(actor.dexId, false);
      if (bundle?.activeForm) {
        this.renderer?.setWildSpriteForm(actor.id, bundle.activeForm, actor.dexId);
      }
    }
    if (!this.selectedTargetId() && actors.length > 0) {
      this.selectTarget(actors[0].id);
    }
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    const targetTag = (event.target as HTMLElement | null)?.tagName;
    if (!this.starterConfirmed() || shouldIgnoreGameKeyEvent(targetTag)) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'c') {
      this.captureTarget();
      return;
    }
    if (key === 'f') {
      this.cyclePartyFormation();
      return;
    }
    if (key === 'x') {
      this.cycleAutoCombat();
      return;
    }
    if (key === 'b') {
      this.cycleBallKind();
      return;
    }
    if (key === 'tab') {
      const party = this.partyFormation();
      if (party && party.members.length > 1) {
        event.preventDefault();
        const nextIdx = ((party.leaderIndex + 1) % party.members.length) as 0 | 1 | 2;
        this.swapLeader(nextIdx);
      }
      return;
    }
    if (key === '1' || key === '2' || key === '3' || key === '4') {
      event.preventDefault();
      this.useMoveSlot(Number(key) - 1);
      return;
    }
    if (key === 'tab') {
      event.preventDefault();
      this.cycleTarget();
      return;
    }
    if (key === 'escape') {
      this.selectTarget(null);
      return;
    }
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

  selectTarget(entityId: string | null): void {
    this.selectedTargetId.set(entityId);
    this.renderer?.setSelectedTargetEntityId(entityId);
  }

  cycleTarget(): void {
    const alive = this.wildActors().filter((w) => w.state !== 'dead');
    if (alive.length === 0) {
      this.selectTarget(null);
      return;
    }
    const currentId = this.selectedTargetId();
    const idx = alive.findIndex((w) => w.id === currentId);
    const next = alive[(idx + 1) % alive.length];
    this.selectTarget(next.id);
  }

  useMoveSlot(slotIndex: number): void {
    if (!this.starterConfirmed() || this.paused() || !this.engine || !this.worldDescriptor) {
      return;
    }
    const move = this.equippedMoves()[slotIndex];
    if (!move) {
      return;
    }
    const cds = this.moveCooldowns();
    if ((cds[slotIndex] ?? 0) > 0) {
      this.combatFeedback.set(`${move.name}: recarregando`);
      return;
    }

    const targetId = this.selectedTargetId() ?? this.findClosestWildId();
    if (!targetId) {
      this.combatFeedback.set('Nenhum Pokémon selvagem próximo.');
      return;
    }
    this.selectTarget(targetId);

    const target = this.wildActors().find((w) => w.id === targetId && w.state !== 'dead');
    const playerEntity = this.engine.getWorldState().entities['player-1'];
    if (!target || !playerEntity) {
      return;
    }

    const dist = Math.hypot(
      target.position.x - playerEntity.transform.position.x,
      target.position.z - playerEntity.transform.position.z,
    );
    if (dist > move.range) {
      this.combatFeedback.set(
        `${move.name}: fora de alcance (${dist.toFixed(1)}m > ${move.range}m)`,
      );
      return;
    }

    const starterBundle = this.resolver.resolvePokemon(this.selectedStarterDexId(), false);
    const targetBundle = this.resolver.resolvePokemon(target.dexId, false);
    const starterStats = starterBundle?.species.baseStats;
    const targetStats = targetBundle?.species.baseStats;

    const attackerActor: CombatActorState = {
      id: 'player-1',
      name: this.activeStarterHud().name,
      team: 'player',
      dexId: this.selectedStarterDexId(),
      level: this.activeStarterHud().level,
      hp: this.activeStarterHud().hp,
      maxHp: this.activeStarterHud().maxHp,
      attack: starterStats?.attack ?? 52,
      defense: starterStats?.defense ?? 45,
      specialAttack: starterStats?.specialAttack ?? 60,
      specialDefense: starterStats?.specialDefense ?? 50,
      speed: starterStats?.speed ?? 60,
      types: starterBundle?.species.types ?? ['normal'],
      position: playerEntity.transform.position,
      cooldownTicks: 0,
      invulnTicks: 0,
      isMiniBoss: false,
      dead: false,
      deathEventEmitted: false,
    };

    const defenderActor: CombatActorState = {
      id: target.id,
      name: targetBundle?.species.name ?? target.id,
      team: 'enemy',
      dexId: target.dexId,
      level: target.level,
      hp: target.hp,
      maxHp: target.maxHp,
      attack: targetStats?.attack ?? 40,
      defense: targetStats?.defense ?? 38,
      specialAttack: targetStats?.specialAttack ?? 40,
      specialDefense: targetStats?.specialDefense ?? 38,
      speed: targetStats?.speed ?? 45,
      types: targetBundle?.species.types ?? ['normal'],
      position: target.position,
      cooldownTicks: 0,
      invulnTicks: 0,
      isMiniBoss: false,
      dead: false,
      deathEventEmitted: false,
    };

    const rng = createDerivedRandomStream(
      this.worldDescriptor.seed,
      'play-combat',
      target.id,
      this.wildTick + slotIndex,
    );
    const dmg = computeCombatDamage(attackerActor, defenderActor, move, rng);

    // Apply cooldown (60 ticks/sec -> seconds)
    const nextCds = [...cds];
    nextCds[slotIndex] = Number((move.cooldownTicks / 20).toFixed(2));
    this.moveCooldowns.set(nextCds);

    if (dmg.evaded) {
      this.combatFeedback.set(`${move.name}: ${targetBundle?.species.name ?? target.id} esquivou!`);
      return;
    }

    const nextHp = Math.max(0, target.hp - dmg.damage);
    this.vfxPool.spawn('hit-flash', target.position.x, target.position.y + 0.5, target.position.z);
    this.audio.playSfx('hit');
    const critLabel = dmg.isCrit ? ' CRÍTICO!' : '';

    if (nextHp <= 0) {
      const xpGain = 25 + target.level * 8;
      this.playerXp.update((x) => x + xpGain);
      this.defeatedCount.update((c) => c + 1);
      if (!this.isPreviewSession()) {
        this.gameplaySession.recordWildDefeat(xpGain, 15, this.resolver.speciesList());
      }
      this.combatFeedback.set(
        `${move.name}: -${dmg.damage} HP!${critLabel} ${targetBundle?.species.name ?? target.id} derrotado (+${xpGain} XP)`,
      );
      this.engine.removeEntity(target.id);
      const remaining = this.wildActors().filter((w) => w.id !== target.id);
      this.wildActors.set(remaining);
      this.selectTarget(remaining[0]?.id ?? null);
    } else {
      this.wildActors.update((list) =>
        list.map((w) => (w.id === target.id ? { ...w, hp: nextHp, state: 'chase' } : w)),
      );
      const effLabel =
        dmg.effectiveness > 1
          ? ' (Super efetivo!)'
          : dmg.effectiveness < 1
            ? ' (Pouco efetivo)'
            : '';
      this.combatFeedback.set(`${move.name}: -${dmg.damage} HP${effLabel}`);
    }
  }

  captureTarget(): void {
    if (!this.starterConfirmed() || this.paused() || !this.engine || !this.worldDescriptor) {
      return;
    }
    const targetId = this.selectedTargetId() ?? this.findClosestWildId();
    if (!targetId) {
      this.combatFeedback.set('Nenhum Pokémon selvagem selecionado.');
      return;
    }
    const target = this.wildActors().find((w) => w.id === targetId && w.state !== 'dead');
    const bundle = target ? this.resolver.resolvePokemon(target.dexId, false) : null;
    if (!target || !bundle) {
      return;
    }
    const rarityFactor =
      target.rarity === 'rare' ? 0.65 : target.rarity === 'uncommon' ? 0.85 : 1.0;
    const res = this.gameplaySession.recordWildCapture(
      bundle.species,
      target.level,
      target.hp,
      target.maxHp,
      this.worldDescriptor.seed,
      this.wildTick + 1,
      this.selectedBallKind(),
      rarityFactor,
      0,
    );
    if (res.success) {
      this.audio.playSfx('capture');
      this.vfxPool.spawn('spark', target.position.x, target.position.y + 0.5, target.position.z);
      const storageMsg = res.sentToStorage ? ' (enviado para armazenamento!)' : '';
      this.combatFeedback.set(
        `${bundle.species.name} capturado${storageMsg} (${Math.round(res.probability * 100)}%)`,
      );
      this.engine.removeEntity(target.id);
      const remaining = this.wildActors().filter((w) => w.id !== target.id);
      this.wildActors.set(remaining);
      this.selectTarget(remaining[0]?.id ?? null);
    } else {
      this.combatFeedback.set(`${bundle.species.name}: ${res.reason}`);
    }
  }

  returnToGuild(): void {
    if (!this.isPreviewSession() && this.gameplaySession.state().guild.activeSession) {
      const outcome = this.defeatedCount() > 0 ? 'victory' : 'abandoned';
      this.gameplaySession.completeExpedition(outcome);
    }
    void this.router.navigateByUrl('/guild');
  }

  private findClosestWildId(): string | null {
    const player = this.engine?.getWorldState().entities['player-1'];
    const alive = this.wildActors().filter((w) => w.state !== 'dead');
    if (!player || alive.length === 0) return null;
    let best = alive[0];
    let bestDist = Infinity;
    for (const w of alive) {
      const d = Math.hypot(
        w.position.x - player.transform.position.x,
        w.position.z - player.transform.position.z,
      );
      if (d < bestDist) {
        bestDist = d;
        best = w;
      }
    }
    return best.id;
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
    if (!this.renderer) return;
    this.renderer.setZoom(this.renderer.getZoom() * 1.15);
  }

  zoomOut(): void {
    if (!this.renderer) return;
    this.renderer.setZoom(this.renderer.getZoom() * 0.85);
  }

  toggleDebugGrid(): void {
    const next = !this.debugGrid();
    this.debugGrid.set(next);
    this.renderer?.setDebugHelpersVisible(next);
  }

  togglePause(): void {
    if (!this.engine) return;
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

    // BUG-002: Select wild Pokémon if clicked near one
    const clickedWild = this.wildActors().find(
      (w) =>
        w.state !== 'dead' &&
        Math.hypot(w.position.x - picked.worldPoint.x, w.position.z - picked.worldPoint.z) <= 1.2,
    );
    if (clickedWild) {
      this.selectTarget(clickedWild.id);
      return;
    }

    const player = this.engine.getWorldState().entities['player-1'];
    if (!player) return;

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
    if (!this.engine) return;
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

  private tickMoveCooldowns(dt: number): void {
    const cds = this.moveCooldowns();
    if (cds.every((c) => c <= 0)) return;
    this.moveCooldowns.set(cds.map((c) => Math.max(0, Number((c - dt).toFixed(2)))));
  }

  private updateNavigationAndGrounding(engine: SimulationEngine, dt: number): void {
    const world = this.worldDescriptor;
    const player = engine.getWorldState().entities['player-1'];
    if (!world || !player) return;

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

    // BUG-003: Sub-stepped circle collision resolution against trunk/rock colliders & water/walls
    const pos = player.transform.position;
    const vel = player.velocity;
    const resolved = resolveEntityCircleMovement(
      pos.x,
      pos.z,
      vel.x,
      vel.z,
      dt,
      0.34,
      world.grid,
      this.circleColliders,
    );
    engine.setEntityPosition('player-1', vec3(resolved.x, resolved.y, resolved.z));
    if (Math.hypot(vel.x, vel.z) > 0.05) {
      this.leaderYawRadians = Math.atan2(vel.x, vel.z);
    }
  }

  private stepPartyFollowers(engine: SimulationEngine, dt: number): void {
    const world = this.worldDescriptor;
    const party = this.partyFormation();
    const player = engine.getWorldState().entities['player-1'];
    if (!world || !party || !player || !this.starterConfirmed() || party.members.length <= 1) {
      return;
    }
    const res = stepPartyFormation(
      party,
      player.transform.position.x,
      player.transform.position.z,
      this.leaderYawRadians,
      world.grid,
      dt,
      this.solidBlockedTiles,
    );
    this.partyFormation.set(res.party);
    for (const member of res.party.members) {
      if (member.slotIndex === res.party.leaderIndex) continue;
      engine.setEntityPosition(member.entityId, member.position);
    }
  }

  private stepWildEntities(engine: SimulationEngine, dt: number): void {
    const world = this.worldDescriptor;
    const player = engine.getWorldState().entities['player-1'];
    if (!world || !player || !this.starterConfirmed()) return;

    this.wildTick++;
    const px = player.transform.position.x;
    const pz = player.transform.position.z;
    const aiStep = stepWildAiActors(
      this.wildActors(),
      px,
      pz,
      world.grid,
      dt,
      this.solidBlockedTiles,
    );
    const updated: WildActorState[] = [];

    for (const next of aiStep.actors) {
      const clampedPos = resolveEntityCircleMovement(
        next.position.x,
        next.position.z,
        0,
        0,
        0,
        0.34,
        world.grid,
        this.circleColliders,
      );
      const finalActor: WildActorState = {
        ...next,
        position: vec3(clampedPos.x, clampedPos.y, clampedPos.z),
      };
      updated.push(finalActor);
      engine.setEntityPosition(finalActor.id, finalActor.position);
      engine.enqueueCommand({
        type: 'move',
        entityId: createEntityId(finalActor.id),
        velocity: vec3(next.desiredVelocityX, 0, next.desiredVelocityZ),
      });
    }

    const table = getEncounterTableForBiome(world.grid.config.kind);
    const ecosystem = stepWildEcosystemRespawn(
      updated,
      world,
      table,
      world.seed,
      this.wildTick,
      px,
      pz,
      this.solidBlockedTiles,
    );
    for (const deadId of ecosystem.despawnedIds) {
      engine.removeEntity(deadId);
    }
    for (const spawned of ecosystem.spawnedActors) {
      engine.enqueueCommand({
        type: 'spawn-test-entity',
        entityId: createEntityId(spawned.id),
        tag: 'creature',
        position: spawned.position,
        collider: { shape: { kind: 'circle', radius: 0.34 }, solid: true },
      });
      const bundle = this.resolver.resolvePokemon(spawned.dexId, false);
      if (bundle?.activeForm) {
        this.renderer?.setWildSpriteForm(spawned.id, bundle.activeForm, spawned.dexId);
      }
    }
    this.wildActors.set(ecosystem.actors);
  }

  private spawnPlayerAndWildEntities(engine: SimulationEngine, world: WorldDescriptor): void {
    const spawnPoi = world.pois[0];
    const spawnPos = spawnPoi ? spawnPoi.position : vec3(0, 0, 0);
    const groundY = sampleTerrainHeight(spawnPos.x, spawnPos.z, world.grid);
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('player-1'),
      tag: 'player',
      position: vec3(spawnPos.x, groundY, spawnPos.z),
      collider: { shape: { kind: 'circle', radius: 0.34 }, solid: true },
    });

    // BUG-001: Spawn biome-appropriate wild Pokémon from encounter tables
    const table = getEncounterTableForBiome(world.grid.config.kind);
    const wilds = spawnWildEntitiesForWorld(
      world,
      table,
      world.seed,
      spawnPos.x,
      spawnPos.z,
      this.solidBlockedTiles,
    );
    this.wildActors.set(wilds);
    for (const w of wilds) {
      engine.enqueueCommand({
        type: 'spawn-test-entity',
        entityId: createEntityId(w.id),
        tag: 'creature',
        position: w.position,
        collider: { shape: { kind: 'circle', radius: 0.34 }, solid: true },
      });
    }
    engine.runTicks(1);
  }
}
