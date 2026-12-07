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
import { PokemonAssetResolverService } from '../../core/services/pokemon-asset-resolver.service';
import { PmdDirectionIndex, SpriteAnimationSpec } from '../../game-engine/domain';
import {
  PMD_DIRECTION_NAMES,
  computeSpritePlacement,
  resolveSpriteAnchorOverride,
} from '../../game-engine/rendering';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-sprite-lab',
  standalone: true,
  imports: [TranslocoPipe, BreadcrumbsComponent, StatePanelComponent],
  templateUrl: './sprite-lab.component.html',
  styleUrl: './sprite-lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SpriteLabComponent implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly toast = inject(ToastService);
  protected readonly resolver = inject(PokemonAssetResolverService);

  private readonly spriteCanvas = viewChild<ElementRef<HTMLCanvasElement>>('spriteCanvas');
  private readonly viewReady = signal(false);

  private sheetImg: HTMLImageElement | null = null;
  private offsetsImg: HTMLImageElement | null = null;
  private loadedSheetPath = '';
  private timerId: ReturnType<typeof setInterval> | null = null;
  private tickAccumulator = 0;

  protected readonly selectedDexId = signal<number>(1);
  protected readonly preferShiny = signal<boolean>(false);
  protected readonly selectedAnimName = signal<string>('Walk');
  protected readonly direction = signal<PmdDirectionIndex>(0);
  protected readonly frameIndex = signal<number>(0);
  protected readonly playing = signal<boolean>(true);
  protected readonly speedMultiplier = signal<number>(1);
  protected readonly zoom = signal<number>(3);
  protected readonly showGrid = signal<boolean>(true);
  protected readonly showBbox = signal<boolean>(true);
  protected readonly showPivot = signal<boolean>(true);
  protected readonly showOffsets = signal<boolean>(false);
  protected readonly demoMode = signal<boolean>(false);
  protected readonly scaleOverride = signal<number>(1);
  protected readonly pivotOffsetX = signal<number>(0);
  protected readonly pivotOffsetY = signal<number>(0);
  protected readonly exportedOverrideJson = signal<string>('');

  protected readonly resolvedBundle = computed(() =>
    this.resolver.resolvePokemon(this.selectedDexId(), this.preferShiny()),
  );

  protected readonly availableAnimations = computed<readonly SpriteAnimationSpec[]>(() => {
    const form = this.resolvedBundle()?.activeForm;
    return form ? Object.values(form.animations) : [];
  });

  protected readonly activeAnim = computed<SpriteAnimationSpec | null>(() => {
    const anims = this.availableAnimations();
    const chosen = anims.find((a) => a.name === this.selectedAnimName());
    return chosen ?? anims[0] ?? null;
  });

  protected readonly directionIndices = computed<readonly PmdDirectionIndex[]>(() => {
    const count = this.activeAnim()?.directionCount ?? 1;
    return Array.from({ length: count }, (_, i) => i as PmdDirectionIndex);
  });

  protected readonly resolvedPlacement = computed(() => {
    const anim = this.activeAnim();
    if (!anim) {
      return null;
    }
    const override = resolveSpriteAnchorOverride(this.selectedDexId(), {
      baseHeightUnits: 1.3 * this.scaleOverride(),
    });
    return computeSpritePlacement(anim, override);
  });

  directionLabel(d: PmdDirectionIndex): string {
    return `Dir ${d} (${PMD_DIRECTION_NAMES[d] ?? 'S'})`;
  }

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
      { label: this.transloco.translate('spriteLab.heading') },
    ];
  });

  constructor() {
    void this.resolver.ensureLoaded();

    this.destroyRef.onDestroy(() => {
      if (this.timerId !== null) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    });

    effect(() => {
      if (!this.viewReady()) {
        return;
      }
      const anim = this.activeAnim();
      if (!anim) {
        return;
      }
      this.ensureImagesLoaded(anim);
      this.drawFrame();
    });

    this.timerId = setInterval(() => {
      if (!this.playing()) {
        return;
      }
      const anim = this.activeAnim();
      if (!anim || anim.durations.length === 0) {
        return;
      }
      this.tickAccumulator += 2 * this.speedMultiplier(); // ~30Hz timer -> 2 ticks at 60Hz
      const currentIdx = this.frameIndex() % anim.durations.length;
      const duration = anim.durations[currentIdx] || 4;
      if (this.tickAccumulator >= duration) {
        this.tickAccumulator -= duration;
        this.frameIndex.set((currentIdx + 1) % anim.durations.length);
      }
    }, 33);
  }

  ngAfterViewInit(): void {
    this.viewReady.set(true);
  }

  onSpeciesChange(event: Event): void {
    const dexId = Number((event.target as HTMLSelectElement).value);
    if (Number.isFinite(dexId)) {
      this.selectedDexId.set(dexId);
      this.frameIndex.set(0);
      this.tickAccumulator = 0;
    }
  }

  onAnimChange(event: Event): void {
    this.selectedAnimName.set((event.target as HTMLSelectElement).value);
    this.frameIndex.set(0);
    this.tickAccumulator = 0;
  }

  onDirectionChange(event: Event): void {
    const d = Number((event.target as HTMLSelectElement).value);
    this.direction.set(Math.max(0, Math.min(7, d)) as PmdDirectionIndex);
  }

  setShiny(shiny: boolean): void {
    this.preferShiny.set(shiny);
    this.frameIndex.set(0);
  }

  togglePlay(): void {
    this.playing.update((v) => !v);
  }

  stepFrame(): void {
    const anim = this.activeAnim();
    if (!anim || anim.durations.length === 0) {
      return;
    }
    this.playing.set(false);
    this.frameIndex.update((i) => (i + 1) % anim.durations.length);
  }

  onSpeedChange(event: Event): void {
    const val = Number((event.target as HTMLSelectElement).value);
    if (Number.isFinite(val)) {
      this.speedMultiplier.set(val);
    }
  }

  onZoomChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.zoom.set(val);
    }
  }

  onScaleOverrideChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.scaleOverride.set(Math.min(2, Math.max(0.5, Number(val.toFixed(2)))));
    }
  }

  onPivotOffsetXChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.pivotOffsetX.set(Math.min(16, Math.max(-16, Math.round(val))));
    }
  }

  onPivotOffsetYChange(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (Number.isFinite(val)) {
      this.pivotOffsetY.set(Math.min(16, Math.max(-16, Math.round(val))));
    }
  }

  exportOverrideJson(): void {
    const payload = {
      schemaVersion: '1.0.0',
      dexId: this.selectedDexId(),
      shiny: this.preferShiny(),
      scaleOverride: this.scaleOverride(),
      pivotOffsetX: this.pivotOffsetX(),
      pivotOffsetY: this.pivotOffsetY(),
    };
    const json = JSON.stringify(payload, null, 2);
    this.exportedOverrideJson.set(json);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sprite-override-${this.selectedDexId()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toast.show(`Override #${this.selectedDexId()}`, 'success');
  }

  private ensureImagesLoaded(anim: SpriteAnimationSpec): void {
    if (this.loadedSheetPath === anim.spriteSheetPath) {
      return;
    }
    this.loadedSheetPath = anim.spriteSheetPath;

    const img = new Image();
    img.onload = () => {
      this.sheetImg = img;
      this.drawFrame();
    };
    img.src = anim.spriteSheetPath;

    if (anim.offsetsPath) {
      const off = new Image();
      off.onload = () => {
        this.offsetsImg = off;
        this.drawFrame();
      };
      off.src = anim.offsetsPath;
    } else {
      this.offsetsImg = null;
    }
  }

  private drawFrame(): void {
    const canvas = this.spriteCanvas()?.nativeElement;
    const anim = this.activeAnim();
    if (!canvas) {
      return;
    }

    const scale = this.zoom() * this.scaleOverride();
    const pad = 16;
    const baseW = anim ? anim.frameWidth : 32;
    const baseH = anim ? anim.frameHeight : 32;
    const drawW = Math.round(baseW * scale);
    const drawH = Math.round(baseH * scale);
    canvas.width = Math.max(180, drawW + pad * 2);
    canvas.height = Math.max(180, drawH + pad * 2);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;

    const ox = Math.floor((canvas.width - drawW) / 2);
    const oy = Math.floor((canvas.height - drawH) / 2);

    if (this.showGrid()) {
      ctx.strokeStyle = 'rgba(123, 224, 152, 0.16)';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 16) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    if (this.demoMode() || !anim) {
      this.drawGeometricDemoCreature(ctx, ox, oy, drawW, drawH);
    } else {
      const cols = Math.max(1, anim.durations.length);
      const col = this.frameIndex() % cols;
      const row = this.direction() % Math.max(1, anim.directionCount);
      const sx = col * anim.frameWidth;
      const sy = row * anim.frameHeight;

      if (this.sheetImg && this.sheetImg.complete && this.sheetImg.naturalWidth > 0) {
        ctx.drawImage(
          this.sheetImg,
          sx,
          sy,
          anim.frameWidth,
          anim.frameHeight,
          ox,
          oy,
          drawW,
          drawH,
        );
      } else {
        this.drawGeometricDemoCreature(ctx, ox, oy, drawW, drawH);
      }

      if (this.showOffsets() && this.offsetsImg && this.offsetsImg.complete) {
        ctx.globalAlpha = 0.65;
        ctx.drawImage(
          this.offsetsImg,
          sx,
          sy,
          anim.frameWidth,
          anim.frameHeight,
          ox,
          oy,
          drawW,
          drawH,
        );
        ctx.globalAlpha = 1;
      }
    }

    if (this.showBbox()) {
      ctx.strokeStyle = '#e09f45';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ox, oy, drawW, drawH);
    }

    if (this.showPivot()) {
      const px = ox + drawW / 2 + this.pivotOffsetX() * this.zoom();
      const py = oy + drawH + this.pivotOffsetY() * this.zoom();
      ctx.strokeStyle = '#5cb874';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - 8, py);
      ctx.lineTo(px + 8, py);
      ctx.moveTo(px, py - 8);
      ctx.lineTo(px, py + 8);
      ctx.stroke();
    }
  }

  private drawGeometricDemoCreature(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    drawW: number,
    drawH: number,
  ): void {
    const cx = ox + drawW / 2;
    const cy = oy + drawH / 2;
    const radius = Math.max(10, Math.min(drawW, drawH) * 0.34);
    const angle = (this.direction() * Math.PI) / 4 + Math.PI / 2;
    const bob = Math.sin(this.frameIndex() * 0.9) * 3;

    ctx.fillStyle = '#4f9f6f';
    ctx.beginPath();
    ctx.arc(cx, cy + bob, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f1f5f2';
    ctx.beginPath();
    ctx.arc(
      cx + Math.cos(angle) * radius * 0.45,
      cy + bob + Math.sin(angle) * radius * 0.45,
      Math.max(3, radius * 0.2),
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}
