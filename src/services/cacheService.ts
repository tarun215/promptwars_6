/**
 * High-performance, memory-efficient Generic LRU (Least Recently Used) Cache.
 * Used for caching API responses, vector embeddings, and expensive impact calculations.
 */

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  capacity: number;
}

interface CacheNode<K, V> {
  key: K;
  value: V;
  expiresAt?: number;
  prev: CacheNode<K, V> | null;
  next: CacheNode<K, V> | null;
}

export class LRUCache<K, V> {
  private capacity: number;
  private defaultTtlMs?: number;
  private cache: Map<K, CacheNode<K, V>>;
  private head: CacheNode<K, V> | null = null;
  private tail: CacheNode<K, V> | null = null;
  private hits: number = 0;
  private misses: number = 0;

  /**
   * @param capacity Maximum number of entries in the cache
   * @param defaultTtlMs Optional default Time-To-Live in milliseconds
   */
  constructor(capacity: number = 100, defaultTtlMs?: number) {
    if (capacity <= 0) {
      throw new Error('LRU Cache capacity must be a positive integer.');
    }
    this.capacity = capacity;
    this.defaultTtlMs = defaultTtlMs;
    this.cache = new Map<K, CacheNode<K, V>>();
  }

  /**
   * Retrieves a value from the cache, moving it to the most recently used position.
   */
  public get(key: K): V | undefined {
    const node = this.cache.get(key);

    if (!node) {
      this.misses++;
      return undefined;
    }

    // Check expiration
    if (node.expiresAt && Date.now() > node.expiresAt) {
      this.delete(key);
      this.misses++;
      return undefined;
    }

    this.hits++;
    this.moveToHead(node);
    return node.value;
  }

  /**
   * Stores a value in the cache. Evicts the least recently used item if capacity is exceeded.
   */
  public set(key: K, value: V, ttlMs?: number): void {
    const existingNode = this.cache.get(key);
    const effectiveTtl = ttlMs ?? this.defaultTtlMs;
    const expiresAt = effectiveTtl ? Date.now() + effectiveTtl : undefined;

    if (existingNode) {
      existingNode.value = value;
      existingNode.expiresAt = expiresAt;
      this.moveToHead(existingNode);
      return;
    }

    if (this.cache.size >= this.capacity) {
      this.evictTail();
    }

    const newNode: CacheNode<K, V> = {
      key,
      value,
      expiresAt,
      prev: null,
      next: this.head,
    };

    if (this.head) {
      this.head.prev = newNode;
    }
    this.head = newNode;

    if (!this.tail) {
      this.tail = newNode;
    }

    this.cache.set(key, newNode);
  }

  /**
   * Deletes a specific entry by key.
   */
  public delete(key: K): boolean {
    const node = this.cache.get(key);
    if (!node) {
      return false;
    }

    this.removeNode(node);
    this.cache.delete(key);
    return true;
  }

  /**
   * Clears all entries from the cache.
   */
  public clear(): void {
    this.cache.clear();
    this.head = null;
    this.tail = null;
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Returns current statistics for performance monitoring.
   */
  public getStats(): CacheStats {
    return {
      hits: this.hits,
      misses: this.misses,
      size: this.cache.size,
      capacity: this.capacity,
    };
  }

  public get size(): number {
    return this.cache.size;
  }

  private moveToHead(node: CacheNode<K, V>): void {
    if (node === this.head) return;

    this.removeNode(node);

    node.prev = null;
    node.next = this.head;

    if (this.head) {
      this.head.prev = node;
    }
    this.head = node;

    if (!this.tail) {
      this.tail = node;
    }
  }

  private removeNode(node: CacheNode<K, V>): void {
    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }

    node.prev = null;
    node.next = null;
  }

  private evictTail(): void {
    if (!this.tail) return;
    const lruKey = this.tail.key;
    this.delete(lruKey);
  }
}
