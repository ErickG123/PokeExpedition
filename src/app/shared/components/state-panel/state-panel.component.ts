import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiPanelState } from '../../models/ui.model';
import { AppIconComponent } from '../icon/app-icon.component';

@Component({
  selector: 'app-state-panel',
  standalone: true,
  imports: [AppIconComponent],
  templateUrl: './state-panel.component.html',
  styleUrl: './state-panel.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatePanelComponent {
  readonly state = input.required<UiPanelState>();
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly actionLabel = input<string | null>(null);
  readonly actionTriggered = output<void>();
}
