import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { AppLanguage, AppTheme } from '../../core/models/app-settings.model';
import { AppPreferencesService } from '../../core/services/app-preferences.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  protected readonly preferences = inject(AppPreferencesService);

  setLanguage(language: AppLanguage): void {
    this.preferences.setLanguage(language);
  }

  setTheme(theme: AppTheme): void {
    this.preferences.setTheme(theme);
  }
}
