import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import {
  ExpeditionBiomeKind,
  GuildBaseState,
  IdleDurationPreset,
  IdleSystemState,
  cancelIdleExpedition,
  claimIdleExpedition,
  completeExpeditionSession,
  createGuildHubStations,
  createInitialGuildState,
  createInitialIdleState,
  evaluateIdleProgress,
  startExpeditionSession,
  startIdleExpedition,
} from '../../game-engine/domain';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-guild-hub',
  imports: [TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './guild-hub.component.html',
  styleUrl: './guild-hub.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuildHubComponent implements AfterViewInit {
  private readonly transloco = inject(TranslocoService);
  private readonly toast = inject(ToastService);
  private readonly hubCanvas = viewChild<ElementRef<HTMLCanvasElement>>('hubCanvas');

  readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => [
    { label: this.transloco.translate('nav.menu'), route: '/menu' },
    { label: this.transloco.translate('guild.heading') },
  ]);

  readonly stations = createGuildHubStations();
  readonly biomeOptions: readonly ExpeditionBiomeKind[] = ['forest', 'cave', 'coast'];
  readonly selectedBiome = signal<ExpeditionBiomeKind>('forest');
  readonly seedInput = signal<number>(2026);
  readonly guildState = signal<GuildBaseState>(createInitialGuildState());
  readonly idleState = signal<IdleSystemState>(createInitialIdleState());
  readonly idleDuration = signal<IdleDurationPreset>('short');
  readonly simulatedNowMs = signal<number>(Date.now());
  readonly partyHpPercent = signal<number>(72);
  readonly confirmAbandon = signal<boolean>(false);

  ngAfterViewInit(): void {
    this.drawHubMap();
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
    this.partyHpPercent.set(100);
    this.toast.show('Party HP restored to 100%', 'success');
  }

  startExpedition(): void {
    const next = startExpeditionSession(this.guildState(), this.selectedBiome(), this.seedInput());
    this.guildState.set(next);
    this.confirmAbandon.set(false);
    this.drawHubMap();
  }

  finishExpedition(outcome: 'victory' | 'defeat' | 'abandoned'): void {
    this.guildState.update((g) => completeExpeditionSession(g, outcome));
    this.confirmAbandon.set(false);
    this.drawHubMap();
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
    this.idleState.set(next);
  }

  simulateOfflineHours(hours: number): void {
    const targetMs = this.simulatedNowMs() + hours * 3600 * 1000;
    this.simulatedNowMs.set(targetMs);
    this.idleState.update((st) => evaluateIdleProgress(st, targetMs));
  }

  claimIdle(): void {
    const res = claimIdleExpedition(this.idleState(), this.simulatedNowMs());
    this.idleState.set(res.updatedState);
    if (res.claimed) {
      this.guildState.update((g) => ({ ...g, gold: g.gold + res.goldAwarded }));
      this.toast.show(`Idle claimed: +${res.goldAwarded}g, +${res.xpAwarded} XP`, 'success');
    }
  }

  cancelIdle(): void {
    this.idleState.update((st) => cancelIdleExpedition(st));
  }

  private drawHubMap(): void {
    const canvas = this.hubCanvas()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 440;
    canvas.height = 240;
    ctx.fillStyle = '#1b2a20';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw cobblestone hub plaza
    ctx.fillStyle = '#2d3b31';
    ctx.fillRect(50, 30, 340, 180);

    for (const st of this.stations) {
      const x = 220 + st.position.x * 20;
      const y = 120 + st.position.z * 14;
      ctx.fillStyle =
        st.kind === 'expedition-portal'
          ? '#4ea8de'
          : st.kind === 'healing-center'
            ? '#5cb874'
            : st.kind === 'chest'
              ? '#e9c46a'
              : '#a98467';
      ctx.fillRect(x - 14, y - 14, 28, 28);
      ctx.fillStyle = '#eef5ef';
      ctx.font = '10px sans-serif';
      ctx.fillText(st.label, x - 28, y + 24);
    }
  }
}
