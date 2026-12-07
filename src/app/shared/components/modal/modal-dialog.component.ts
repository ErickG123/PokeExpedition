import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { AppIconComponent } from '../icon/app-icon.component';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  imports: [AppIconComponent],
  templateUrl: './modal-dialog.component.html',
  styleUrl: './modal-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalDialogComponent {
  private readonly document = inject(DOCUMENT);
  private readonly dialogRef = viewChild<ElementRef<HTMLElement>>('dialogPanel');
  private previousFocused: HTMLElement | null = null;

  readonly open = input.required<boolean>();
  readonly title = input.required<string>();
  readonly closeLabel = input<string>('Close');
  readonly closed = output<void>();

  constructor() {
    effect(() => {
      if (this.open()) {
        this.previousFocused = this.document.activeElement as HTMLElement | null;
        queueMicrotask(() => {
          const panel = this.dialogRef()?.nativeElement;
          const firstFocusable = panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
          (firstFocusable ?? panel)?.focus();
        });
      } else if (this.previousFocused) {
        this.previousFocused.focus();
        this.previousFocused = null;
      }
    });
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closed.emit();
      return;
    }

    if (event.key !== 'Tab') {
      return;
    }

    const panel = this.dialogRef()?.nativeElement;
    if (!panel) {
      return;
    }

    const focusables = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    const active = this.document.activeElement;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
