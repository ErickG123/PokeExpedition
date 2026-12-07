import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { describe, expect, it } from 'vitest';
import { StaticTranslocoLoader } from '../../core/i18n/transloco-loader';
import { WorldGeneratorComponent } from './world-generator.component';

describe('WorldGeneratorComponent (EXP-00-R03)', () => {
  it('keeps exportedJson synchronized across sequential seed regenerations (2026 -> 4040 -> 7777)', async () => {
    await TestBed.configureTestingModule({
      imports: [WorldGeneratorComponent],
      providers: [
        provideRouter([]),
        provideTransloco({
          config: {
            availableLangs: ['pt-BR', 'en'],
            defaultLang: 'pt-BR',
            reRenderOnLangChange: true,
          },
          loader: StaticTranslocoLoader,
        }),
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(WorldGeneratorComponent);
    const component = fixture.componentInstance as unknown as {
      exportJson(): void;
      onSeedChange(event: Event): void;
      regenerate(): void;
      world(): { seed: number; worldHash: string };
      exportedJson(): string;
    };

    fixture.detectChanges();
    component.exportJson();

    const initialParsed = JSON.parse(component.exportedJson()) as {
      seed: number;
      worldHash: string;
    };
    expect(initialParsed.seed).toBe(2026);
    expect(initialParsed.worldHash).toBe(component.world().worldHash);

    component.onSeedChange({ target: { value: '4040' } } as unknown as Event);
    component.regenerate();
    const seed4040Parsed = JSON.parse(component.exportedJson()) as {
      seed: number;
      worldHash: string;
    };
    expect(seed4040Parsed.seed).toBe(4040);
    expect(seed4040Parsed.worldHash).toBe(component.world().worldHash);
    expect(seed4040Parsed.worldHash).not.toBe(initialParsed.worldHash);

    component.onSeedChange({ target: { value: '7777' } } as unknown as Event);
    component.regenerate();
    const seed7777Parsed = JSON.parse(component.exportedJson()) as {
      seed: number;
      worldHash: string;
    };
    expect(seed7777Parsed.seed).toBe(7777);
    expect(seed7777Parsed.worldHash).toBe(component.world().worldHash);
    expect(seed7777Parsed.worldHash).not.toBe(seed4040Parsed.worldHash);
  });
});
