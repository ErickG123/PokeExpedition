import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AppLanguage } from './core/models/app-settings.model';
import { AppPreferencesService } from './core/services/app-preferences.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoPipe],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly preferences = inject(AppPreferencesService);

  toggleLanguage(): void {
    const next: AppLanguage = this.preferences.language() === 'pt-BR' ? 'en' : 'pt-BR';
    this.preferences.setLanguage(next);
  }

  retryLoad(): void {
    this.preferences.setReady();
  }
}
