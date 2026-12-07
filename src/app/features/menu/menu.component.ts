import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { SaveAvailabilityService } from '../../core/services/save-availability.service';
import { SaveGameService } from '../../core/services/save-game.service';
import { AppIconComponent } from '../../shared/components/icon/app-icon.component';
import { ModalDialogComponent } from '../../shared/components/modal/modal-dialog.component';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [RouterLink, TranslocoPipe, AppIconComponent, ModalDialogComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuComponent {
  private readonly router = inject(Router);
  protected readonly saveAvailability = inject(SaveAvailabilityService);
  private readonly saveGameService = inject(SaveGameService);
  protected readonly newGameModalOpen = signal(false);

  openNewGameModal(): void {
    this.newGameModalOpen.set(true);
  }

  closeNewGameModal(): void {
    this.newGameModalOpen.set(false);
  }

  proceedToViewportPreview(): void {
    this.newGameModalOpen.set(false);
    void this.router.navigateByUrl('/play');
  }
}
