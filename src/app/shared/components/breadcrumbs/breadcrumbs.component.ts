import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbItem } from '../../models/ui.model';
import { AppIconComponent } from '../icon/app-icon.component';

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [RouterLink, AppIconComponent],
  templateUrl: './breadcrumbs.component.html',
  styleUrl: './breadcrumbs.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbsComponent {
  readonly items = input.required<readonly BreadcrumbItem[]>();
  readonly ariaLabel = input<string>('Breadcrumb');
}
