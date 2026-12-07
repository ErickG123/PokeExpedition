import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-play',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, AppIconComponent],
  templateUrl: './play.component.html',
  styleUrl: './play.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayComponent {
  private readonly toastService = inject(ToastService);
  private readonly transloco = inject(TranslocoService);

  protected readonly hudVisible = signal(true);

  onUnavailableAction(): void {
    this.toastService.show(this.transloco.translate('play.hudActionUnavailable'), 'warning');
  }
}
