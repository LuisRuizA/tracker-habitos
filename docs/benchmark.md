# Benchmark de ordenamiento — Sprint 4 (H4.3)

Comando ejecutado: `npm run bench` (`node src/shared/algorithms/benchmark.ts`).

## Resultados

| Tamaño            | Burbuja (O(n^2)) | Mergesort | Quicksort | Array.prototype.sort |
| :---------------- | :--------------: | :-------: | :-------: | :------------------: |
| 1.000 elementos   |     18.3 ms      |  2.8 ms   |  3.3 ms   |        0.4 ms        |
| 10.000 elementos  |     263.2 ms     |  12.8 ms  |  13.2 ms  |        3.5 ms        |
| 100.000 elementos |     Omitido      | 123.5 ms  |  99.3 ms  |       49.9 ms        |

## Gráfico comparativo (10.000 elementos, menor es mejor)

```mermaid
xychart-beta
    title "Tiempo de ordenamiento (10.000 elementos, ms)"
    x-axis ["Burbuja", "Mergesort", "Quicksort", "Array.sort"]
    y-axis "ms" 0 --> 300
    bar [263.2, 12.8, 13.2, 3.5]
```
