interface DoublyNode<T> {
  value: T;
  next: DoublyNode<T> | null;
  prev: DoublyNode<T> | null;
}

export class DoublyLinkedList<T> {
  private head: DoublyNode<T> | null = null;
  private tail: DoublyNode<T> | null = null;
  private length = 0;

  append(value: T): void {
    const node: DoublyNode<T> = { value, next: null, prev: this.tail };
    if (this.tail) {
      this.tail.next = node;
    } else {
      this.head = node;
    }
    this.tail = node;
    this.length += 1;
  }

  prepend(value: T): void {
    const node: DoublyNode<T> = { value, next: this.head, prev: null };
    if (this.head) {
      this.head.prev = node;
    } else {
      this.tail = node;
    }
    this.head = node;
    this.length += 1;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.length || !this.head) {
      return undefined;
    }

    let current: DoublyNode<T> | null = this.head;
    for (let i = 0; i < index; i += 1) {
      current = current ? current.next : null;
    }
    if (!current) return undefined;

    const value = current.value;
    if (current.prev) {
      current.prev.next = current.next;
    } else {
      this.head = current.next;
    }

    if (current.next) {
      current.next.prev = current.prev;
    } else {
      this.tail = current.prev;
    }

    this.length -= 1;
    return value;
  }

  get size(): number {
    return this.length;
  }

  toArray(): T[] {
    const result: T[] = [];
    let current = this.head;
    while (current) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }
}