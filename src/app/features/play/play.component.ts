import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { UnavailableNoticeComponent } from '../../shared/components/unavailable-notice/unavailable-notice.component';

@Component({
  selector: 'app-play',
  standalone: true,
  imports: [TranslocoPipe, UnavailableNoticeComponent],
  templateUrl: './play.component.html',
  styleUrl: './play.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlayComponent {}
