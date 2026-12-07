import { DisposableResource } from './rendering.model';
import { ResourceCache } from './resource-cache';

describe('ResourceCache', () => {
  it('tracks refcounts and disposes only when refCount reaches zero', () => {
    let disposeCalls = 0;
    const factory = (): DisposableResource => ({
      dispose: () => {
        disposeCalls++;
      },
    });

    const cache = new ResourceCache<DisposableResource>();
    const resA = cache.acquire('mat-wood', factory);
    const resB = cache.acquire('mat-wood', factory);

    expect(resA).toBe(resB);
    expect(cache.getRefCount('mat-wood')).toBe(2);

    cache.release('mat-wood');
    expect(cache.getRefCount('mat-wood')).toBe(1);
    expect(disposeCalls).toBe(0);

    cache.release('mat-wood');
    expect(cache.getRefCount('mat-wood')).toBe(0);
    expect(cache.size()).toBe(0);
    expect(disposeCalls).toBe(1);
  });
});
