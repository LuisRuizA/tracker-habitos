// Algoritmos de ordenamiento (Unidad 2 - Épica E4).
export type Compare<T> = (a: T, b: T) => number;

export function bubbleSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  const result = [...items];
  for (let end = result.length - 1; end > 0; end--) {
    let swapped = false;
    for (let i = 0; i < end; i++) {
      if (compare(result[i] as T, result[i + 1] as T) > 0) {
        [result[i], result[i + 1]] = [result[i + 1] as T, result[i] as T];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

export function mergeSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) return [...items];
  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);

  const result: T[] = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (compare(left[i] as T, right[j] as T) <= 0) {
      result.push(left[i++] as T);
    } else {
      result.push(right[j++] as T);
    }
  }
  return [...result, ...left.slice(i), ...right.slice(j)];
}

export function quickSort<T>(items: readonly T[], compare: Compare<T>): T[] {
  if (items.length <= 1) return [...items];
  const pivot = items[Math.floor(items.length / 2)] as T;
  const left: T[] = [];
  const middle: T[] = [];
  const right: T[] = [];

  for (const item of items) {
    const cmp = compare(item, pivot);
    if (cmp < 0) left.push(item);
    else if (cmp > 0) right.push(item);
    else middle.push(item);
  }

  return [...quickSort(left, compare), ...middle, ...quickSort(right, compare)];
}

export type SortDirection = 'asc' | 'desc';

export interface SortCriterion<T> {
  getValue: (item: T) => string | number;
  direction?: SortDirection;
}

export function createMultiCriteriaComparator<T>(
  criteria: readonly SortCriterion<T>[]
): Compare<T> {
  return (a, b) => {
    for (const criterion of criteria) {
      const valA = criterion.getValue(a);
      const valB = criterion.getValue(b);
      const cmp =
        typeof valA === 'number' && typeof valB === 'number'
          ? valA - valB
          : String(valA).localeCompare(String(valB));

      if (cmp !== 0) {
        return criterion.direction === 'desc' ? -cmp : cmp;
      }
    }
    return 0;
  };
}

export function sortByCriteria<T>(
  items: readonly T[],
  criteria: readonly SortCriterion<T>[],
  algorithm: (items: readonly T[], compare: Compare<T>) => T[] = mergeSort
): T[] {
  const comparator = createMultiCriteriaComparator(criteria);
  return algorithm(items, comparator);
}