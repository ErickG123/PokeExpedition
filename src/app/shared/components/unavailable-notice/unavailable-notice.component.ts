import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';

@Component({
  selector: 'app-unavailable-notice',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './unavailable-notice.component.html',
  styleUrl: './unavailable-notice.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UnavailableNoticeComponent {
  readonly heading = input.required<string>();
  readonly notice = input.required<string>();
  readonly roadmapHint = input.required<string>();
}
