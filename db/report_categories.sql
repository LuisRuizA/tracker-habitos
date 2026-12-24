-- H10.4: Reporte de hábitos completados por categoría (JOIN + GROUP BY)
SELECT
  c.id,
  c.name AS categoria,
  COUNT(h.id) AS total_habitos,
  COUNT(hl.id) FILTER (WHERE hl.done_on = CURRENT_DATE) AS completados_hoy
FROM categories c
LEFT JOIN habits h ON h.category_id = c.id
LEFT JOIN habit_logs hl ON hl.habit_id = h.id
GROUP BY c.id, c.name
ORDER BY c.name;