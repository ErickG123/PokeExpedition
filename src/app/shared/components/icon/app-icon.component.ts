import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconName } from '../../models/ui.model';

@Component({
  selector: 'app-icon',
  standalone: true,
  templateUrl: './app-icon.component.html',
  styleUrl: './app-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppIconComponent {
  readonly name = input.required<IconName>();
  readonly size = input<number>(20);
  readonly ariaLabel = input<string | null>(null);
}
