import { describe, it, expect } from 'vitest';
import { LRUCache } from '../services/cacheService';

describe('LRUCache Service', () => {
  it('stores and retrieves items correctly', () => {
    const cache = new LRUCache<string, number>(3);
    cache.set('a', 10);
    cache.set('b', 20);

    expect(cache.get('a')).toBe(10);
    expect(cache.get('b')).toBe(20);
    expect(cache.get('c')).toBeUndefined();
  });

  it('evicts the least recently used entry when capacity is exceeded', () => {
    const cache = new LRUCache<string, string>(2);
    cache.set('key1', 'val1');
    cache.set('key2', 'val2');

    // Access key1 to make key2 the least recently used
    cache.get('key1');

    // Add key3 -> key2 should be evicted
    cache.set('key3', 'val3');

    expect(cache.get('key1')).toBe('val1');
    expect(cache.get('key3')).toBe('val3');
    expect(cache.get('key2')).toBeUndefined();
  });

  it('tracks hits and misses accurately in cache statistics', () => {
    const cache = new LRUCache<string, string>(5);
    cache.set('hello', 'world');

    cache.get('hello'); // hit
    cache.get('hello'); // hit
    cache.get('missing'); // miss

    const stats = cache.getStats();
    expect(stats.hits).toBe(2);
    expect(stats.misses).toBe(1);
    expect(stats.size).toBe(1);
  });

  it('handles item deletion and cache clearing', () => {
    const cache = new LRUCache<string, number>(5);
    cache.set('x', 1);
    cache.set('y', 2);

    expect(cache.delete('x')).toBe(true);
    expect(cache.get('x')).toBeUndefined();
    expect(cache.size).toBe(1);

    cache.clear();
    expect(cache.size).toBe(0);
  });
});
