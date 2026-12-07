import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { createSeedValue } from '../../game-engine/domain';
import {
  TEXTURE_PRESETS,
  TextureBuffer,
  TextureHistoryEntry,
  TextureRecipe,
  exportTextureRecipeJson,
  generateTextureBuffer,
  importTextureRecipeJson,
} from '../../game-engine/procedural';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-texture-lab',
  standalone: true,
  imports: [TranslocoPipe, BreadcrumbsComponent, StatePanelComponent],
  templateUrl: './texture-lab.component.html',
  styleUrl: './texture-lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextureLabComponent implements AfterViewInit {
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly toastService = inject(ToastService);

  private readonly zoomCanvas = viewChild<ElementRef<HTMLCanvasElement>>('zoomCanvas');
  private readonly tiledCanvas = viewChild<ElementRef<HTMLCanvasElement>>('tiledCanvas');
  private readonly variantCanvas = viewChild<ElementRef<HTMLCanvasElement>>('variantCanvas');
  private readonly viewReady = signal(false);

  protected readonly presets = TEXTURE_PRESETS;
  protected readonly selectedPresetId = signal<string>(TEXTURE_PRESETS[0].id);
  protected readonly activeRecipe = signal<TextureRecipe>(TEXTURE_PRESETS[0].recipe);
  protected readonly seedInput = signal<number>(1024);
  protected readonly jsonInput = signal<string>('');
  protected readonly importError = signal<string | null>(null);
  protected readonly history = signal<readonly TextureHistoryEntry[]>([]);

  protected readonly primaryBuffer = computed<TextureBuffer>(() => {
    const seed = createSeedValue(this.seedInput());
    return generateTextureBuffer(this.activeRecipe(), seed);
  });

  protected readonly variantBuffer = computed<TextureBuffer>(() => {
    const seed = createSeedValue(this.seedInput() + 1);
    return generateTextureBuffer(this.activeRecipe(), seed);
  });

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
      { label: this.transloco.translate('textureLab.heading') },
    ];
  });

  constructor() {
    effect(() => {
      if (!this.viewReady()) {
        return;
      }
      const primary = this.primaryBuffer();
      const variant = this.variantBuffer();
      this.paintToCanvas(this.zoomCanvas()?.nativeElement, primary, 1);
      this.paintToCanvas(this.tiledCanvas()?.nativeElement, primary, 3);
      this.paintToCanvas(this.variantCanvas()?.nativeElement, variant, 1);
      this.recordHistory(primary);
    });
  }

  ngAfterViewInit(): void {
    this.viewReady.set(true);
  }

  selectPreset(presetId: string): void {
    const found = this.presets.find((p) => p.id === presetId);
    if (!found) {
      return;
    }
    this.selectedPresetId.set(found.id);
    this.activeRecipe.set(found.recipe);
    this.importError.set(null);
  }

  onSeedChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.seedInput.set(Number.isFinite(value) ? Math.trunc(value) : 0);
  }

  onResolutionChange(event: Event): void {
    const res = Number((event.target as HTMLSelectElement).value) as 64 | 128 | 256;
    if (res === 64 || res === 128 || res === 256) {
      this.activeRecipe.update((r) => ({ ...r, resolution: res }));
    }
  }

  onPaletteColorChange(index: number, event: Event): void {
    const hex = (event.target as HTMLInputElement).value;
    this.activeRecipe.update((r) => ({
      ...r,
      palette: r.palette.map((c, i) => (i === index ? hex : c)),
    }));
  }

  resetRecipe(): void {
    this.selectPreset(this.selectedPresetId());
    this.seedInput.set(1024);
    this.jsonInput.set('');
  }

  exportJson(): void {
    const json = exportTextureRecipeJson(this.activeRecipe());
    this.jsonInput.set(json);
    this.importError.set(null);
    this.toastService.show(this.activeRecipe().id + ' JSON', 'info', 2500);
  }

  onJsonInputChange(event: Event): void {
    this.jsonInput.set((event.target as HTMLTextAreaElement).value);
  }

  applyImportedJson(): void {
    const result = importTextureRecipeJson(this.jsonInput());
    if (!result.valid || !result.value) {
      this.importError.set(result.errors.join(' '));
      return;
    }
    this.importError.set(null);
    this.activeRecipe.set(result.value);
    this.toastService.show(result.value.id, 'success', 2500);
  }

  exportPng(): void {
    const canvas = this.zoomCanvas()?.nativeElement;
    if (!canvas || typeof document === 'undefined') {
      return;
    }
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${this.activeRecipe().id}-${this.seedInput()}.png`;
    link.click();
  }

  private paintToCanvas(
    canvas: HTMLCanvasElement | undefined,
    buffer: TextureBuffer,
    repeat: number,
  ): void {
    if (!canvas) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = buffer.width;
    tileCanvas.height = buffer.height;
    const tileCtx = tileCanvas.getContext('2d');
    if (!tileCtx) {
      return;
    }

    const imgData = new ImageData(new Uint8ClampedArray(buffer.rgba), buffer.width, buffer.height);
    tileCtx.putImageData(imgData, 0, 0);

    canvas.width = buffer.width * repeat;
    canvas.height = buffer.height * repeat;
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < repeat; y++) {
      for (let x = 0; x < repeat; x++) {
        ctx.drawImage(tileCanvas, x * buffer.width, y * buffer.height);
      }
    }
  }

  private recordHistory(buffer: TextureBuffer): void {
    const recipe = this.activeRecipe();
    const seed = createSeedValue(this.seedInput());
    const entryId = `${recipe.id}:${seed}:${buffer.bufferHash}`;

    this.history.update((items) => {
      if (items[0]?.id === entryId) {
        return items;
      }
      const next: TextureHistoryEntry = {
        id: entryId,
        recipeId: recipe.id,
        seed,
        resolution: buffer.width,
        bufferHash: buffer.bufferHash,
      };
      return [next, ...items.filter((i) => i.id !== entryId)].slice(0, 6);
    });
  }
}
