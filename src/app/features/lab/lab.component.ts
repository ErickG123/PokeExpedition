import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { UnavailableNoticeComponent } from '../../shared/components/unavailable-notice/unavailable-notice.component';

@Component({
  selector: 'app-lab',
  standalone: true,
  imports: [TranslocoPipe, UnavailableNoticeComponent],
  templateUrl: './lab.component.html',
  styleUrl: './lab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabComponent {}
