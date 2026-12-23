// Pruebas pendientes de tus estructuras de datos (épica E3).
// Cuando implementes cada una, reemplaza `it.todo` por pruebas reales.
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, it, expect } from 'vitest';
import { DoublyLinkedList } from '../../src/structures/doublyLinkedList.js';
import { Queue } from '../../src/structures/queue.js';
import { HashTable } from '../../src/structures/hashTable.js';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('B');
    list.append('C');
    list.prepend('A');

    expect(list.toArray()).toEqual(['A', 'B', 'C']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<string>();
    list.append('A');
    list.append('B');
    list.append('C');
    list.append('D');

    expect(list.removeAt(1)).toBe('B');
    expect(list.toArray()).toEqual(['A', 'C', 'D']);
  });

  it('toArray recorre de inicio a fin', () => {
    const list = new DoublyLinkedList<number>();
    list.append(1);
    list.append(2);
    list.append(3);

    expect(list.toArray()).toEqual([1, 2, 3]);
  });
});

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    queue.enqueue('primero');
    queue.enqueue('segundo');
    queue.enqueue('tercero');

    expect(queue.dequeue()).toBe('primero');
    expect(queue.dequeue()).toBe('segundo');
    expect(queue.dequeue()).toBe('tercero');
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    for (let i = 0; i < total; i++) {
      queue.enqueue(i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      expect(queue.dequeue()).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(queue.size()).toBe(0);
    expect(elapsedMs).toBeLessThan(3000);
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<string, number>();
    table.set('uno', 1);
    table.set('dos', 2);
    table.set('uno', 10);

    expect(table.get('uno')).toBe(10);
    expect(table.get('dos')).toBe(2);
    expect(table.get('inexistente')).toBeUndefined();
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<string, string>(4, 10);
    for (let i = 0; i < 40; i++) {
      table.set(`clave-${i}`, `valor-${i}`);
    }

    expect(table.size()).toBe(40);
    for (let i = 0; i < 40; i++) {
      expect(table.get(`clave-${i}`)).toBe(`valor-${i}`);
    }
  });

  it('crece (rehash) al superar el factor de carga', () => {
    const table = new HashTable<string, number>(8, 0.75);
    const initialCap = table.getCapacity();

    for (let i = 0; i < 20; i++) {
      table.set(`k-${i}`, i);
    }

    expect(table.getCapacity()).toBeGreaterThan(initialCap);
    expect(table.get('k-0')).toBe(0);
    expect(table.get('k-19')).toBe(19);
  });

  it('busca en tiempo constante promedio con 10.000 claves', () => {
    const table = new HashTable<string, number>();
    const total = 10_000;

    for (let i = 0; i < total; i++) {
      table.set(`item-${i}`, i);
    }

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      expect(table.get(`item-${i}`)).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(elapsedMs).toBeLessThan(1500);
  });
});