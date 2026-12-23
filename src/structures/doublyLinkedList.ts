export class DoublyNode<T> {
  value: T;
  prev: DoublyNode<T> | null = null;
  next: DoublyNode<T> | null = null;

  constructor(value: T) {
    this.value = value;
  }
}

export class DoublyLinkedList<T> {
  private head: DoublyNode<T> | null = null;
  private tail: DoublyNode<T> | null = null;
  private length = 0;

  append(value: T): void {
    const node = new DoublyNode(value);
    if (!this.tail) {
      this.head = node;
      this.tail = node;
      this.length++;
      return;
    }
    node.prev = this.tail;
    this.tail.next = node;
    this.tail = node;
    this.length++;
  }

  prepend(value: T): void {
    const node = new DoublyNode(value);
    if (!this.head) {
      this.head = node;
      this.tail = node;
      this.length++;
      return;
    }
    node.next = this.head;
    this.head.prev = node;
    this.head = node;
    this.length++;
  }

  removeAt(index: number): T | undefined {
    if (index < 0 || index >= this.length || !this.head) {
      return undefined;
    }

    let current: DoublyNode<T> | null = this.head;
    for (let i = 0; i < index; i++) {
      current = current!.next;
    }
    if (!current) return undefined;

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

    this.length--;
    return current.value;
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