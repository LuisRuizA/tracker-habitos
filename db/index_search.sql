-- H10.5: Demostración de índice con EXPLAIN ANALYZE (antes y después)
-- 1) Antes del índice
EXPLAIN ANALYZE
SELECT id, title
FROM habits
WHERE LOWER(title) LIKE 'agua%';

-- 2) Crear índice para la búsqueda principal
CREATE INDEX IF NOT EXISTS idx_habits_title_lower ON habits (LOWER(title));

-- 3) Después del índice
EXPLAIN ANALYZE
SELECT id, title
FROM habits
WHERE LOWER(title) LIKE 'agua%';