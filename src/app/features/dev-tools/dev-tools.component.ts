import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { BreadcrumbItem } from '../../shared/models/ui.model';

@Component({
  selector: 'app-dev-tools',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, BreadcrumbsComponent, AppIconComponent],
  templateUrl: './dev-tools.component.html',
  styleUrl: './dev-tools.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DevToolsComponent {
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools') },
    ];
  });
}
