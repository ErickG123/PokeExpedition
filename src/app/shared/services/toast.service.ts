import { Injectable, signal } from '@angular/core';
import { ToastMessage, ToastTone } from '../models/ui.model';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  private readonly items = signal<readonly ToastMessage[]>([]);

  readonly toasts = this.items.asReadonly();

  show(text: string, tone: ToastTone = 'info', durationMs = 4000): number {
    const id = this.nextId++;
    this.items.update((list) => [...list, { id, text, tone }]);

    if (durationMs > 0) {
      setTimeout(() => {
        this.dismiss(id);
      }, durationMs);
    }

    return id;
  }

  dismiss(id: number): void {
    this.items.update((list) => list.filter((item) => item.id !== id));
  }

  clear(): void {
    this.items.set([]);
  }
}
