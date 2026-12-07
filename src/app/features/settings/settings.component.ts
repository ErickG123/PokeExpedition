import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppLanguage, AppTheme, QualityPreset } from '../../core/models/app-settings.model';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, BreadcrumbsComponent],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  private readonly transloco = inject(TranslocoService);
  protected readonly preferences = inject(AppPreferencesService);

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.settings') },
    ];
  });

  setLanguage(language: AppLanguage): void {
    this.preferences.setLanguage(language);
  }

  setTheme(theme: AppTheme): void {
    this.preferences.setTheme(theme);
  }

  onVolumeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.preferences.setMasterVolume(Number(target.value));
  }

  setQuality(quality: QualityPreset): void {
    this.preferences.setQualityPreset(quality);
  }

  toggleReducedMotion(): void {
    this.preferences.setReducedMotion(!this.preferences.reducedMotion());
  }
}
