// Pruebas de ordenamiento y búsqueda.

import { describe, expect, it } from 'vitest';
import { bubbleSort, mergeSort, quickSort } from '../../src/shared/algorithms/sort.ts';

const byNumber = (a: number, b: number) => a - b;

function binarySearch(arr: readonly number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const current = arr[mid] as number;
    if (current === target) return mid;
    if (current < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}

describe('bubbleSort (ejemplo resuelto)', () => {
  it('ordena números de menor a mayor', () => {
    expect(bubbleSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no modifica el arreglo original', () => {
    const original = [3, 1, 2];
    bubbleSort(original, byNumber);
    expect(original).toEqual([3, 1, 2]);
  });

  it('maneja arreglos vacíos, de un elemento y con repetidos', () => {
    expect(bubbleSort([], byNumber)).toEqual([]);
    expect(bubbleSort([7], byNumber)).toEqual([7]);
    expect(bubbleSort([2, 1, 2, 1], byNumber)).toEqual([1, 1, 2, 2]);
  });

  it('ordena objetos por cualquier criterio', () => {
    const people = [
      { name: 'Ana', age: 30 },
      { name: 'Luis', age: 21 },
    ];
    expect(bubbleSort(people, (a, b) => a.age - b.age).map((p) => p.name)).toEqual([
      'Luis',
      'Ana',
    ]);
  });
});

describe('mergeSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(mergeSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('es estable: los elementos iguales conservan su orden original', () => {
    const items = [
      { id: 'a', group: 2 },
      { id: 'b', group: 1 },
      { id: 'c', group: 2 },
      { id: 'd', group: 1 },
    ];
    expect(mergeSort(items, (x, y) => x.group - y.group)).toEqual([
      { id: 'b', group: 1 },
      { id: 'd', group: 1 },
      { id: 'a', group: 2 },
      { id: 'c', group: 2 },
    ]);
  });

  it('da el mismo resultado que Array.prototype.sort con 10.000 números al azar', () => {
    const randomNumbers = Array.from({ length: 10_000 }, () =>
      Math.floor(Math.random() * 100_000)
    );
    const expected = [...randomNumbers].sort(byNumber);
    expect(mergeSort(randomNumbers, byNumber)).toEqual(expected);
  });
});

describe('quickSort (H4.1)', () => {
  it('ordena números de menor a mayor', () => {
    expect(quickSort([5, 3, 8, 1, 9, 2], byNumber)).toEqual([1, 2, 3, 5, 8, 9]);
  });

  it('no se degrada con un arreglo ya ordenado de 10.000 elementos', () => {
    const sortedInput = Array.from({ length: 10_000 }, (_, i) => i);
    const start = performance.now();
    const result = quickSort(sortedInput, byNumber);
    const elapsedMs = performance.now() - start;

    expect(result).toEqual(sortedInput);
    expect(elapsedMs).toBeLessThan(2000);
  });
});

describe('binarySearch (H4.2)', () => {
  it('encuentra el índice de un elemento existente', () => {
    expect(binarySearch([1, 3, 5, 7, 9, 11], 7)).toBe(3);
  });

  it('devuelve -1 si el elemento no está', () => {
    expect(binarySearch([1, 3, 5, 7, 9, 11], 8)).toBe(-1);
  });
});