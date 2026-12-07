import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { StaticTranslocoLoader } from '../../core/i18n/transloco-loader';
import { SaveAvailabilityService } from '../../core/services/save-availability.service';
import { MenuComponent } from './menu.component';

describe('MenuComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MenuComponent],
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
  });

  it('disables Continue button when no local save exists and enables it when available', async () => {
    const saveAvailability = TestBed.inject(SaveAvailabilityService);
    const fixture = TestBed.createComponent(MenuComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const continueBtn = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find((btn) => btn.textContent?.includes('Continuar'));
    expect(continueBtn?.disabled).toBe(true);

    saveAvailability.setSaveAvailable(true);
    await fixture.whenStable();
    fixture.detectChanges();
    expect(continueBtn?.disabled).toBe(false);
  });
});
