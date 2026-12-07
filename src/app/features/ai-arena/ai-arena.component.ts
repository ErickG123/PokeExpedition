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
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { createSeedValue, vec3 } from '../../game-engine/domain';
import {
  BIOME_TERRAIN_PRESETS,
  CoreBiomeKind,
  WorldDescriptor,
  composeWorld,
} from '../../game-engine/procedural';
import {
  PartyFormationState,
  WildActorState,
  getEncounterTableForBiome,
  spawnWildEntitiesForWorld,
  stepPartyFormation,
  stepWildAiActors,
  swapPartyLeader,
} from '../../game-engine/simulation';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';

@Component({
  selector: 'app-ai-arena',
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './ai-arena.component.html',
  styleUrl: './ai-arena.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AiArenaComponent implements AfterViewInit, OnDestroy {
  private readonly transloco = inject(TranslocoService);
  private readonly arenaCanvas = viewChild<ElementRef<HTMLCanvasElement>>('arenaCanvas');
  private timerId: ReturnType<typeof setInterval> | null = null;
  private world: WorldDescriptor | null = null;
  private blockedTiles = new Set<number>();

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
    { label: 'AI & Party Arena' },
  ]);

  readonly biomes = BIOME_TERRAIN_PRESETS;
  readonly selectedBiome = signal<CoreBiomeKind>('forest');
  readonly seedInput = signal<number>(2026);
  readonly running = signal<boolean>(false);
  readonly tickCount = signal<number>(0);
  readonly pathRequests = signal<number>(0);
  readonly stuckRecoveries = signal<number>(0);
  readonly wildActors = signal<readonly WildActorState[]>([]);
  readonly partyState = signal<PartyFormationState>({ leaderIndex: 0, members: [] });

  ngAfterViewInit(): void {
    this.resetArena();
    this.timerId = setInterval(() => {
      if (this.running()) {
        this.stepOnce();
      }
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  onSeedChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.seedInput.set(Math.floor(val));
      this.resetArena();
    }
  }

  selectBiome(kind: CoreBiomeKind): void {
    this.selectedBiome.set(kind);
    this.resetArena();
  }

  toggleRun(): void {
    this.running.update((v) => !v);
  }

  swapLeader(): void {
    const party = this.partyState();
    const nextIdx = ((party.leaderIndex + 1) % 3) as 0 | 1 | 2;
    this.partyState.set(swapPartyLeader(party, nextIdx));
    this.drawArena();
  }

  resetArena(): void {
    const cfg = this.biomes.find((b) => b.kind === this.selectedBiome()) ?? this.biomes[0];
    const seed = createSeedValue(this.seedInput());
    const world = composeWorld(cfg, seed);
    this.world = world;
    this.blockedTiles = new Set(
      world.placements.filter((p) => p.solid).map((p) => p.tileZ * world.grid.width + p.tileX),
    );

    const spawn = world.pois[0]?.position ?? vec3(0, 0, 0);
    const table = getEncounterTableForBiome(cfg.kind);
    const actors = spawnWildEntitiesForWorld(
      world,
      table,
      seed,
      spawn.x,
      spawn.z,
      this.blockedTiles,
    );

    this.wildActors.set(actors);
    this.partyState.set({
      leaderIndex: 0,
      members: [
        {
          slotIndex: 0,
          entityId: 'party-0',
          dexId: 1,
          level: 5,
          hp: 35,
          maxHp: 35,
          position: spawn,
          stuckTicks: 0,
        },
        {
          slotIndex: 1,
          entityId: 'party-1',
          dexId: 4,
          level: 5,
          hp: 32,
          maxHp: 32,
          position: vec3(spawn.x - 1.5, spawn.y, spawn.z - 1.5),
          stuckTicks: 0,
        },
        {
          slotIndex: 2,
          entityId: 'party-2',
          dexId: 7,
          level: 5,
          hp: 36,
          maxHp: 36,
          position: vec3(spawn.x + 1.5, spawn.y, spawn.z - 1.5),
          stuckTicks: 0,
        },
      ],
    });
    this.tickCount.set(0);
    this.pathRequests.set(0);
    this.stuckRecoveries.set(0);
    this.drawArena();
  }

  stepOnce(): void {
    if (!this.world) return;
    const tick = this.tickCount() + 1;
    this.tickCount.set(tick);

    const party = this.partyState();
    const leader = party.members[party.leaderIndex];
    const lx = leader ? leader.position.x + Math.cos(tick * 0.08) * 0.22 : 0;
    const lz = leader ? leader.position.z + Math.sin(tick * 0.08) * 0.22 : 0;

    const aiRes = stepWildAiActors(
      this.wildActors(),
      lx,
      lz,
      this.world.grid,
      0.1,
      this.blockedTiles,
      2,
    );
    const partyRes = stepPartyFormation(
      party,
      lx,
      lz,
      tick * 0.08,
      this.world.grid,
      0.1,
      this.blockedTiles,
    );

    this.wildActors.set(aiRes.actors);
    this.pathRequests.set(aiRes.pathRequestsThisTick);
    this.partyState.set(partyRes.party);
    this.stuckRecoveries.update((n) => n + partyRes.stuckRecoveriesThisTick);
    this.drawArena();
  }

  private drawArena(): void {
    const canvas = this.arenaCanvas()?.nativeElement;
    const world = this.world;
    if (!canvas || !world) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scale = 6;
    canvas.width = world.grid.width * scale;
    canvas.height = world.grid.height * scale;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const tile of world.grid.tiles) {
      ctx.fillStyle = tile.water ? '#2b7aa8' : tile.walkable ? '#3a6640' : '#263029';
      ctx.fillRect(tile.tileX * scale, tile.tileZ * scale, scale, scale);
    }

    const halfW = world.grid.width / 2;
    const halfH = world.grid.height / 2;

    // Wild actors & aggro rings
    for (const actor of this.wildActors()) {
      const ax = (actor.position.x + halfW) * scale;
      const az = (actor.position.z + halfH) * scale;
      ctx.strokeStyle = 'rgba(224, 90, 71, 0.35)';
      ctx.beginPath();
      ctx.arc(ax, az, actor.aggroRadius * scale, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = actor.state === 'chase' || actor.state === 'aggro' ? '#ff595e' : '#f4a261';
      ctx.fillRect(ax - 3, az - 3, 6, 6);
    }

    // Party members
    const party = this.partyState();
    for (let i = 0; i < party.members.length; i++) {
      const m = party.members[i];
      const mx = (m.position.x + halfW) * scale;
      const mz = (m.position.z + halfH) * scale;
      ctx.fillStyle = i === party.leaderIndex ? '#7be098' : '#72efdd';
      ctx.beginPath();
      ctx.arc(mx, mz, i === party.leaderIndex ? 5 : 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
