import { FrameLoopPort } from '../domain';

export interface FrameLoopHost {
  requestAnimationFrame(cb: (timestampMs: number) => void): number;
  cancelAnimationFrame(handle: number): void;
  addVisibilityListener?(listener: () => void): void;
  removeVisibilityListener?(listener: () => void): void;
  isHidden?(): boolean;
}

function createDefaultHost(): FrameLoopHost {
  return {
    requestAnimationFrame: (cb) => globalThis.requestAnimationFrame(cb),
    cancelAnimationFrame: (handle) => globalThis.cancelAnimationFrame(handle),
    addVisibilityListener: (listener) => {
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', listener);
      }
    },
    removeVisibilityListener: (listener) => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', listener);
      }
    },
    isHidden: () => (typeof document !== 'undefined' ? document.hidden : false),
  };
}

/** Single-loop browser RAF adapter with tab-visibility handling and clean teardown. */
export class AnimationFrameLoopAdapter implements FrameLoopPort {
  private readonly host: FrameLoopHost;
  private rafId: number | null = null;
  private running = false;
  private disposed = false;
  private lastTimestampMs: number | null = null;
  private callback: ((deltaSeconds: number) => void) | null = null;

  private readonly onVisibilityChange = (): void => {
    // Reset timestamp on tab hide/show so returning to tab does not produce a giant dt
    this.lastTimestampMs = null;
  };

  constructor(host: FrameLoopHost = createDefaultHost()) {
    this.host = host;
  }

  start(onFrame: (deltaSeconds: number) => void): void {
    if (this.disposed || this.running) {
      return;
    }
    this.callback = onFrame;
    this.running = true;
    this.lastTimestampMs = null;
    this.host.addVisibilityListener?.(this.onVisibilityChange);
    this.scheduleNext();
  }

  stop(): void {
    if (!this.running) {
      return;
    }
    this.running = false;
    if (this.rafId !== null) {
      this.host.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.host.removeVisibilityListener?.(this.onVisibilityChange);
    this.lastTimestampMs = null;
  }

  dispose(): void {
    this.stop();
    this.disposed = true;
    this.callback = null;
  }

  isRunning(): boolean {
    return this.running;
  }

  private scheduleNext(): void {
    if (!this.running || this.disposed) {
      return;
    }
    this.rafId = this.host.requestAnimationFrame(this.handleFrame);
  }

  private readonly handleFrame = (timestampMs: number): void => {
    if (!this.running || this.disposed) {
      return;
    }

    if (this.host.isHidden?.()) {
      this.lastTimestampMs = null;
      this.scheduleNext();
      return;
    }

    const deltaSeconds =
      this.lastTimestampMs === null ? 0 : Math.max(0, (timestampMs - this.lastTimestampMs) / 1000);
    this.lastTimestampMs = timestampMs;

    this.callback?.(deltaSeconds);
    this.scheduleNext();
  };
}
