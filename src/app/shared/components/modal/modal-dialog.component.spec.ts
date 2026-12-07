import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ModalDialogComponent } from './modal-dialog.component';

@Component({
  standalone: true,
  imports: [ModalDialogComponent],
  template: `
    <app-modal-dialog [open]="open()" title="Test Modal" (closed)="closedCount = closedCount + 1">
      <button type="button">Inner Button</button>
    </app-modal-dialog>
  `,
})
class TestHostComponent {
  readonly open = signal(true);
  closedCount = 0;
}

describe('ModalDialogComponent', () => {
  it('emits closed when Escape key is pressed', async () => {
    await TestBed.configureTestingModule({
      imports: [TestHostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(TestHostComponent);
    await fixture.whenStable();
    fixture.detectChanges();

    const backdrop = (fixture.nativeElement as HTMLElement).querySelector('.modal-backdrop');
    expect(backdrop).toBeTruthy();

    backdrop?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(fixture.componentInstance.closedCount).toBe(1);
  });
});
