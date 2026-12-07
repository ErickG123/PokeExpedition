import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppPreferencesService } from '../../core/services/app-preferences.service';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { ModalDialogComponent } from '../../shared/components/modal/modal-dialog.component';
import { StatePanelComponent } from '../../shared/components/state-panel/state-panel.component';
import { BreadcrumbItem, IconName } from '../../shared/models/ui.model';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-design-system-demo',
  standalone: true,
  imports: [
    TranslocoPipe,
    BreadcrumbsComponent,
    AppIconComponent,
    ModalDialogComponent,
    StatePanelComponent,
  ],
  templateUrl: './design-system-demo.component.html',
  styleUrl: './design-system-demo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DesignSystemDemoComponent {
  private readonly transloco = inject(TranslocoService);
  private readonly preferences = inject(AppPreferencesService);
  private readonly toastService = inject(ToastService);

  protected readonly modalOpen = signal(false);

  protected readonly iconList: readonly IconName[] = [
    'compass',
    'leaf',
    'wrench',
    'settings',
    'play',
    'continue',
    'palette',
    'backpack',
    'info',
    'warning',
    'check',
    'close',
  ];

  protected readonly breadcrumbs = computed<readonly BreadcrumbItem[]>(() => {
    this.preferences.language();
    return [
      { label: this.transloco.translate('nav.menu'), route: '/' },
      { label: this.transloco.translate('nav.devTools'), route: '/dev-tools' },
      { label: this.transloco.translate('nav.designSystem') },
    ];
  });

  openModal(): void {
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  triggerToast(): void {
    this.toastService.show(this.transloco.translate('designSystem.toastSample'), 'success');
  }
}
