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
import { Router } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { GameplaySessionService } from '../../core/services/gameplay-session.service';
import { PokemonAssetResolverService } from '../../core/services/pokemon-asset-resolver.service';
import { WorldSessionService } from '../../core/services/world-session.service';
import {
  ExpeditionBiomeKind,
  GUILD_NPCS,
  GuildNpcDefinition,
  IdleDurationPreset,
  cancelIdleExpedition,
  claimIdleExpedition,
  createEntityId,
  createGuildHubStations,
  evaluateIdleProgress,
  findNearestInteractableNpc,
  startIdleExpedition,
  vec3,
} from '../../game-engine/domain';
import { InputController, shouldIgnoreGameKeyEvent } from '../../game-engine/input';
import { AnimationFrameLoopAdapter, ThreeWorldRendererAdapter } from '../../game-engine/rendering';
import { SimulationEngine } from '../../game-engine/simulation';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { ModalDialogComponent } from '../../shared/components/modal/modal-dialog.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-guild-hub',
  imports: [TranslocoPipe, BreadcrumbsComponent, ModalDialogComponent],
  templateUrl: './guild-hub.component.html',
  styleUrl: './guild-hub.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuildHubComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly gameplaySession = inject(GameplaySessionService);
  private readonly resolver = inject(PokemonAssetResolverService);
  private readonly worldSession = inject(WorldSessionService);
  private readonly toast = inject(ToastService);
  private readonly hubStageHost = viewChild<ElementRef<HTMLElement>>('hubStageHost');

  private engine: SimulationEngine | null = null;
  private renderer: ThreeWorldRendererAdapter | null = null;
  private loop: AnimationFrameLoopAdapter | null = null;
  private readonly inputController = new InputController();

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('guild.heading') },
  ]);

  readonly npcs = GUILD_NPCS;
  readonly stations = createGuildHubStations();
  readonly biomeOptions: readonly ExpeditionBiomeKind[] = ['forest', 'cave', 'coast'];
  readonly selectedBiome = signal<ExpeditionBiomeKind>('forest');
  readonly seedInput = signal<number>(2026);
  readonly guildState = computed(() => this.gameplaySession.state().guild);
  readonly idleState = computed(() => this.gameplaySession.state().idle);
  readonly idleDuration = signal<IdleDurationPreset>('short');
  readonly simulatedNowMs = signal<number>(Date.now());
  readonly partyHpPercent = computed(() => this.gameplaySession.state().partyHpPercent);
  readonly confirmAbandon = signal<boolean>(false);

  readonly nearbyNpc = signal<GuildNpcDefinition | null>(null);
  readonly activeDialogNpc = signal<GuildNpcDefinition | null>(null);

  constructor() {
    void this.resolver.ensureLoaded();
    this.destroyRef.onDestroy(() => {
      this.loop?.dispose();
      this.loop = null;
      this.renderer?.dispose();
      this.renderer = null;
      this.engine = null;
    });
  }

  ngAfterViewInit(): void {
    const host = this.hubStageHost()?.nativeElement;
    if (!host) return;

    const snapshot = this.worldSession.generateSync('forest', 1024, 'guild-plaza', true);
    const engine = new SimulationEngine({ seed: snapshot.seed });
    const renderer = new ThreeWorldRendererAdapter(host, {
      qualityPreset: this.preferences.qualityPreset(),
      debugHelpers: false,
    });
    this.engine = engine;
    this.renderer = renderer;

    if (renderer.isWebGLSupported()) {
      renderer.mountWorldSnapshot(snapshot);
    }

    // Spawn player in Guild Plaza center
    engine.enqueueCommand({
      type: 'spawn-test-entity',
      entityId: createEntityId('player-1'),
      tag: 'player',
      position: vec3(0, 0, 0),
      collider: { shape: { kind: 'circle', radius: 0.45 }, solid: true },
    });

    // Spawn Guild NPCs around the plaza
    for (const npc of this.npcs) {
      engine.enqueueCommand({
        type: 'spawn-test-entity',
        entityId: createEntityId(npc.id),
        tag: 'creature',
        position: vec3(npc.worldX, 0, npc.worldZ),
        collider: { shape: { kind: 'circle', radius: 0.42 }, solid: true },
      });
    }

    // Attach real starter sprite if catalog is loaded
    const starter = this.resolver.resolvePokemon(4, false);
    if (starter?.activeForm) {
      renderer.setPlayerSpriteForm(starter.activeForm, 4);
    }

    const loop = new AnimationFrameLoopAdapter();
    this.loop = loop;
    loop.start((dt) => {
      const res = engine.step(dt);
      if (renderer.isWebGLSupported()) {
        renderer.render(res.snapshot);
      }
      const player = res.snapshot.entities.find((e) => e.id === 'player-1');
      if (player) {
        const nearest = findNearestInteractableNpc(
          player.transform.position.x,
          player.transform.position.z,
          this.npcs,
        );
        this.nearbyNpc.set(nearest?.npc ?? null);
      }
    });
  }

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.activeDialogNpc() !== null) {
      return;
    }
    const targetTag = (event.target as HTMLElement | null)?.tagName;
    if (shouldIgnoreGameKeyEvent(targetTag, false)) {
      return;
    }
    const key = event.key.toLowerCase();
    if (key === 'e') {
      const candidate = this.nearbyNpc();
      if (candidate) {
        this.openNpcDialog(candidate);
      }
      return;
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      this.inputController.setKeyDown(key);
      this.applyMovement();
    }
  }

  @HostListener('window:keyup', ['$event'])
  onKeyUp(event: KeyboardEvent): void {
    const key = event.key.toLowerCase();
    if (this.inputController.setKeyUp(key)) {
      this.applyMovement();
    }
  }

  @HostListener('window:blur')
  onBlur(): void {
    this.inputController.clearAll();
    this.engine?.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
  }

  openNpcDialog(npc: GuildNpcDefinition): void {
    this.inputController.clearAll();
    this.engine?.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
    this.activeDialogNpc.set(npc);
  }

  closeNpcDialog(): void {
    this.activeDialogNpc.set(null);
  }

  executeNpcAction(npc: GuildNpcDefinition): void {
    switch (npc.actionId) {
      case 'heal':
        this.healParty();
        break;
      case 'expedition':
        if (this.guildState().activeSession === null) {
          this.startExpedition();
        }
        break;
      case 'collection':
        this.closeNpcDialog();
        void this.router.navigate(['/collection']);
        return;
      case 'controls':
        break;
    }
    this.closeNpcDialog();
  }

  isPortuguese(): boolean {
    return this.preferences.language() === 'pt-BR';
  }

  private applyMovement(): void {
    if (!this.engine) return;
    const dir = this.inputController.getMovementVector();
    if (dir.x === 0 && dir.z === 0) {
      this.engine.enqueueCommand({ type: 'stop', entityId: createEntityId('player-1') });
      return;
    }
    this.engine.enqueueCommand({
      type: 'move',
      entityId: createEntityId('player-1'),
      velocity: vec3(dir.x * 3.2, 0, dir.z * 3.2),
    });
  }

  onSeedChange(event: Event): void {
    const v = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(v)) {
      this.seedInput.set(Math.floor(v));
    }
  }

  isUnlocked(biome: ExpeditionBiomeKind): boolean {
    return this.guildState().unlockedBiomes.includes(biome);
  }

  healParty(): void {
    this.gameplaySession.healParty();
    this.toast.show('Party HP restored to 100%', 'success');
  }

  startExpedition(): void {
    this.gameplaySession.beginExpedition(this.selectedBiome(), this.seedInput());
    this.confirmAbandon.set(false);
  }

  enterActiveExpedition(): void {
    const active = this.guildState().activeSession;
    const biome = active?.biomeId ?? this.selectedBiome();
    const seed = active?.seed ?? this.seedInput();
    void this.router.navigate(['/play'], { queryParams: { biome, seed } });
  }

  finishExpedition(outcome: 'victory' | 'defeat' | 'abandoned'): void {
    this.gameplaySession.completeExpedition(outcome);
    this.confirmAbandon.set(false);
  }

  startIdle(): void {
    const now = Date.now();
    this.simulatedNowMs.set(now);
    const busy = this.guildState().activeSession ? ['pkmn-1-1'] : [];
    const next = startIdleExpedition(
      this.idleState(),
      this.selectedBiome(),
      ['pkmn-idle-2'],
      this.idleDuration(),
      now,
      this.seedInput(),
      busy,
    );
    this.gameplaySession.updateGuildAndIdle(this.guildState(), next);
  }

  simulateOfflineHours(hours: number): void {
    const targetMs = this.simulatedNowMs() + hours * 3600 * 1000;
    this.simulatedNowMs.set(targetMs);
    this.gameplaySession.updateGuildAndIdle(
      this.guildState(),
      evaluateIdleProgress(this.idleState(), targetMs),
    );
  }

  claimIdle(): void {
    const res = claimIdleExpedition(this.idleState(), this.simulatedNowMs());
    const nextGuild = res.claimed
      ? { ...this.guildState(), gold: this.guildState().gold + res.goldAwarded }
      : this.guildState();
    this.gameplaySession.updateGuildAndIdle(nextGuild, res.updatedState);
    if (res.claimed) {
      this.toast.show(`Idle claimed: +${res.goldAwarded}g, +${res.xpAwarded} XP`, 'success');
    }
  }

  cancelIdle(): void {
    this.gameplaySession.updateGuildAndIdle(
      this.guildState(),
      cancelIdleExpedition(this.idleState()),
    );
  }
}
