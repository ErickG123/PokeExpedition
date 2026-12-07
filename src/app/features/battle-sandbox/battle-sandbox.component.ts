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
import { CombatArenaState, CombatCommand, stepCombatArena } from '../../game-engine/simulation';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';

@Component({
  selector: 'app-battle-sandbox',
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './battle-sandbox.component.html',
  styleUrl: './battle-sandbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BattleSandboxComponent implements AfterViewInit, OnDestroy {
  private readonly transloco = inject(TranslocoService);
  private readonly arenaCanvas = viewChild<ElementRef<HTMLCanvasElement>>('battleCanvas');
  private timerId: ReturnType<typeof setInterval> | null = null;
  private queuedCommands: CombatCommand[] = [];

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
    { label: 'Battle Sandbox' },
  ]);

  readonly seedInput = signal<number>(2026);
  readonly playerLevel = signal<number>(6);
  readonly autoAttackEnabled = signal<boolean>(true);
  readonly arenaState = signal<CombatArenaState>(this.buildInitialState(2026, 6, false));

  readonly playerActor = computed(
    () => this.arenaState().actors.find((a) => a.team === 'player') ?? null,
  );
  readonly enemyActors = computed(() => this.arenaState().actors.filter((a) => a.team === 'enemy'));
  readonly recentEvents = computed(() => [...this.arenaState().events].slice(-10).reverse());

  ngAfterViewInit(): void {
    this.drawBattle();
    this.timerId = setInterval(() => {
      if (this.arenaState().outcome === 'ongoing') {
        this.stepTick();
      }
    }, 140);
  }

  ngOnDestroy(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  toggleInvulnerable(): void {
    this.arenaState.update((s) => ({ ...s, devInvulnerable: !s.devInvulnerable }));
  }

  queueMove(moveId: string): void {
    const p = this.playerActor();
    const target = this.enemyActors().find((e) => !e.dead) ?? this.enemyActors()[0];
    if (!p || !target) return;

    this.queuedCommands.push({
      casterId: p.id,
      moveId,
      targetPos: target.position,
      targetId: target.id,
    });
    this.stepTick();
  }

  resetBattle(): void {
    this.queuedCommands = [];
    this.arenaState.set(
      this.buildInitialState(
        this.seedInput(),
        this.playerLevel(),
        this.arenaState().devInvulnerable,
      ),
    );
    this.drawBattle();
  }

  stepTick(): void {
    const cur = this.arenaState();
    const cmds: CombatCommand[] = [...this.queuedCommands];
    this.queuedCommands = [];

    const player = cur.actors.find((a) => a.team === 'player' && !a.dead);
    const livingEnemy = cur.actors.find((a) => a.team === 'enemy' && !a.dead);

    if (
      this.autoAttackEnabled() &&
      player &&
      livingEnemy &&
      player.cooldownTicks === 0 &&
      cmds.length === 0
    ) {
      cmds.push({
        casterId: player.id,
        moveId: 'ember',
        targetPos: livingEnemy.position,
        targetId: livingEnemy.id,
      });
    }

    if (player) {
      for (const e of cur.actors) {
        if (e.team === 'enemy' && !e.dead && e.cooldownTicks === 0) {
          cmds.push({
            casterId: e.id,
            moveId: e.isMiniBoss ? 'shock-wave' : 'tackle',
            targetPos: player.position,
            targetId: player.id,
          });
        }
      }
    }

    const next = stepCombatArena(cur, cmds, createSeedValue(this.seedInput()));
    this.arenaState.set(next);
    this.drawBattle();
  }

  private buildInitialState(
    _seedNum: number,
    playerLvl: number,
    devInvulnerable: boolean,
  ): CombatArenaState {
    return {
      tick: 0,
      actors: [
        {
          id: 'player-starter',
          team: 'player',
          dexId: 4,
          name: 'Charmander',
          level: playerLvl,
          hp: 48 + playerLvl * 4,
          maxHp: 48 + playerLvl * 4,
          attack: 52,
          defense: 43,
          specialAttack: 65,
          specialDefense: 50,
          speed: 65,
          types: ['fire'],
          position: vec3(-3, 0, 0),
          cooldownTicks: 0,
          invulnTicks: 0,
          isMiniBoss: false,
          dead: false,
          deathEventEmitted: false,
        },
        {
          id: 'wild-caterpie',
          team: 'enemy',
          dexId: 10,
          name: 'Caterpie',
          level: 4,
          hp: 34,
          maxHp: 34,
          attack: 30,
          defense: 35,
          specialAttack: 20,
          specialDefense: 20,
          speed: 45,
          types: ['bug'],
          position: vec3(2.2, 0, -1.2),
          cooldownTicks: 8,
          invulnTicks: 0,
          isMiniBoss: false,
          dead: false,
          deathEventEmitted: false,
        },
        {
          id: 'miniboss-vileplume',
          team: 'enemy',
          dexId: 45,
          name: 'Vileplume (Mini-Boss)',
          level: 7,
          hp: 68,
          maxHp: 68,
          attack: 50,
          defense: 55,
          specialAttack: 70,
          specialDefense: 60,
          speed: 45,
          types: ['grass', 'poison'],
          position: vec3(3.4, 0, 1.4),
          cooldownTicks: 14,
          invulnTicks: 0,
          isMiniBoss: true,
          dead: false,
          deathEventEmitted: false,
        },
      ],
      telegraphs: [],
      projectiles: [],
      events: [],
      outcome: 'ongoing',
      exitUnlocked: false,
      devInvulnerable,
      nextEntitySeq: 1,
    };
  }

  private drawBattle(): void {
    const canvas = this.arenaCanvas()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 480;
    canvas.height = 240;
    ctx.fillStyle = '#19261d';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const toPx = (x: number, z: number) => ({
      px: 240 + x * 36,
      py: 120 + z * 36,
    });

    const st = this.arenaState();

    // Telegraphs
    for (const t of st.telegraphs) {
      const { px, py } = toPx(t.targetPos.x, t.targetPos.z);
      ctx.strokeStyle = '#ff6b6b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, t.radius * 24, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Actors
    for (const a of st.actors) {
      const { px, py } = toPx(a.position.x, a.position.z);
      ctx.fillStyle = a.dead
        ? '#4a524d'
        : a.team === 'player'
          ? '#5cb874'
          : a.isMiniBoss
            ? '#e76f51'
            : '#f4a261';
      ctx.beginPath();
      ctx.arc(px, py, a.isMiniBoss ? 18 : 13, 0, Math.PI * 2);
      ctx.fill();
    }

    // Projectiles
    for (const p of st.projectiles) {
      const { px, py } = toPx(p.position.x, p.position.z);
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
