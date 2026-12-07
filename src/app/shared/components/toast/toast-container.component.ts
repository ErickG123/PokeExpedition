import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ToastService } from '../../services/toast.service';
import { AppIconComponent } from '../icon/app-icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [AppIconComponent],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  protected readonly toastService = inject(ToastService);
  readonly dismissLabel = input<string>('Dismiss');
}
