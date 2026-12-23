type Entry<K, V> = [K, V];

export class HashTable<K, V> {
  private buckets: Array<Array<Entry<K, V>>>;
  private sizeCount = 0;
  private readonly maxLoadFactor: number;

  constructor(initialCapacity = 16, maxLoadFactor = 0.75) {
    this.buckets = Array.from({ length: Math.max(4, initialCapacity) }, () => []);
    this.maxLoadFactor = maxLoadFactor;
  }

  private hash(key: K, capacity: number): number {
    const str = String(key);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0) % capacity;
  }

  private resize(newCapacity: number): void {
    const oldBuckets = this.buckets;
    this.buckets = Array.from({ length: newCapacity }, () => []);
    this.sizeCount = 0;

    for (const bucket of oldBuckets) {
      for (const [key, value] of bucket) {
        this.set(key, value);
      }
    }
  }

  set(key: K, value: V): void {
    const index = this.hash(key, this.buckets.length);
    const bucket = this.buckets[index];

    for (const entry of bucket) {
      if (entry[0] === key) {
        entry[1] = value;
        return;
      }
    }

    bucket.push([key, value]);
    this.sizeCount++;

    if (this.sizeCount / this.buckets.length > this.maxLoadFactor) {
      this.resize(this.buckets.length * 2);
    }
  }

  get(key: K): V | undefined {
    const index = this.hash(key, this.buckets.length);
    const bucket = this.buckets[index];

    for (const [k, v] of bucket) {
      if (k === key) {
        return v;
      }
    }
    return undefined;
  }

  getCapacity(): number {
    return this.buckets.length;
  }

  size(): number {
    return this.sizeCount;
  }
}