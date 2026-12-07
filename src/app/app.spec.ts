import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTransloco } from '@jsverse/transloco';
import { App } from './app';
import { routes } from './app.routes';
import { StaticTranslocoLoader } from './core/i18n/transloco-loader';
import { AppPreferencesService } from './core/services/app-preferences.service';

describe('App Shell', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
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

  it('should create the app shell', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render title and PT-BR navigation by default', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('PokéExpedition');
    expect(compiled.textContent).toContain('Jogar');
    expect(compiled.textContent).toContain('Laboratório');
    expect(compiled.textContent).toContain('Configurações');
  });

  it('should switch language between PT-BR and EN', async () => {
    const fixture = TestBed.createComponent(App);
    const prefs = TestBed.inject(AppPreferencesService);
    await fixture.whenStable();
    fixture.detectChanges();

    prefs.setLanguage('en');
    await fixture.whenStable();
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Play');
    expect(compiled.textContent).toContain('Laboratory');
    expect(compiled.textContent).toContain('Settings');
  });
});
