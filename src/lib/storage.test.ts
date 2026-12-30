import { describe, expect, it, vi } from 'vitest';
import { createMemoryStore, getBrowserStorage } from './storage';

describe('createMemoryStore', () => {
  it('behaves like a small key-value store', () => {
    const store = createMemoryStore();
    expect(store.getItem('k')).toBeNull();
    store.setItem('k', 'v');
    expect(store.getItem('k')).toBe('v');
    store.setItem('k', 'v2');
    expect(store.getItem('k')).toBe('v2');
    store.removeItem('k');
    expect(store.getItem('k')).toBeNull();
  });
});

describe('getBrowserStorage', () => {
  it('returns localStorage when it works', () => {
    expect(getBrowserStorage()).toBe(window.localStorage);
  });

  it('returns null when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(getBrowserStorage()).toBeNull();
  });
});
