import { TestBed } from '@angular/core/testing';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
    service.clear();
  });

  it('adds and dismisses toast messages', () => {
    const id = service.show('Saved', 'success', 0);
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0]?.text).toBe('Saved');

    service.dismiss(id);
    expect(service.toasts().length).toBe(0);
  });
});
