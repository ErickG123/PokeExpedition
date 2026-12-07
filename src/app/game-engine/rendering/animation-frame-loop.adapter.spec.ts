import { AnimationFrameLoopAdapter } from './animation-frame-loop.adapter';
import { FrameLoopHost } from './rendering.model';

describe('AnimationFrameLoopAdapter', () => {
  it('prevents duplicate RAF loops, resets delta on visibility change, and disposes cleanly', () => {
    let nextHandle = 1;
    const cancelled: number[] = [];
    const callbacks: {
      raf?: (ts: number) => void;
      visibility?: () => void;
    } = {};

    const host: FrameLoopHost = {
      requestAnimationFrame: (cb) => {
        callbacks.raf = cb;
        return nextHandle++;
      },
      cancelAnimationFrame: (handle) => {
        cancelled.push(handle);
      },
      addVisibilityListener: (listener) => {
        callbacks.visibility = listener;
      },
      removeVisibilityListener: (listener) => {
        if (callbacks.visibility === listener) {
          callbacks.visibility = undefined;
        }
      },
      isHidden: () => false,
    };

    const deltas: number[] = [];
    const loop = new AnimationFrameLoopAdapter(host);

    loop.start((dt) => deltas.push(dt));
    // Second start must be ignored while running
    loop.start((dt) => deltas.push(dt));
    expect(loop.isRunning()).toBe(true);
    expect(nextHandle).toBe(2);

    callbacks.raf?.(1000);
    callbacks.raf?.(1016);
    expect(deltas[0]).toBe(0);
    expect(deltas[1]).toBeCloseTo(0.016, 4);

    // Simulate tab visibility change: next frame must reset delta to 0
    callbacks.visibility?.();
    callbacks.raf?.(5000);
    expect(deltas[2]).toBe(0);

    loop.dispose();
    expect(loop.isRunning()).toBe(false);
    expect(cancelled.length).toBe(1);
    expect(callbacks.visibility).toBeUndefined();
  });
});
