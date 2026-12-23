export interface QueueItem<T> {
  value: T;
  priority: number;
}

export class PriorityQueue<T> {
  private items: QueueItem<T>[] = [];

  enqueue(value: T, priority = 0): void {
    this.items.push({ value, priority });
    this.items.sort((a, b) => a.priority - b.priority);
  }

  dequeue(): T | undefined {
    return this.items.shift()?.value;
  }

  peek(): T | undefined {
    return this.items[0]?.value;
  }

  get size(): number {
    return this.items.length;
  }
}