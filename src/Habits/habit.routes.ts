// GET    /api/habits          -> 200 lista
// GET    /api/habits/report   -> 200 reporte agrupado
// GET    /api/habits/:id      -> 200 uno · 404 si no existe
// POST   /api/habits          -> 201 creado · 400 si los datos no son válidos
// PUT    /api/habits/:id      -> 200 editado · 400 · 404
// DELETE /api/habits/:id      -> 204 sin contenido · 404

import { Router } from 'express';
import type pg from 'pg';
import { z } from 'zod';
import {
  actualizarHabito,
  crearHabito,
  eliminarHabito,
  listarHabitos,
  obtenerHabitoPorId,
} from './habit.repository.ts';
import { requireRole } from '../shared/auth.ts';

const idParam = z.coerce.number().int().positive();

const crearHabitoBody = z.object({
  usuario_id: z.coerce.number().int().positive(),
  titulo: z.string().trim().min(1).max(100),
  etiqueta_ids: z.array(z.coerce.number().int().positive()).optional(),
});

const actualizarHabitoBody = z
  .object({
    titulo: z.string().trim().min(1).max(100).optional(),
    completado_hoy: z.boolean().optional(),
    ultima_fecha: z.string().date().nullable().optional(),
  })
  .refine(
    (data) =>
      data.titulo !== undefined ||
      data.completado_hoy !== undefined ||
      data.ultima_fecha !== undefined,
    { message: 'Debes enviar al menos un campo para actualizar' },
  );

export function createHabitRouter(db: pg.Pool | pg.Client): Router {
  const router = Router();

  router.get('/', async (req, res, next) => {
    try {
      const usuarioIdRaw = req.query.usuario_id;
      const usuarioId =
        usuarioIdRaw !== undefined ? idParam.parse(usuarioIdRaw) : undefined;
      const habits = await listarHabitos(db, usuarioId);
      res.json(habits);
    } catch (error) {
      next(error);
    }
  });

  router.get('/report', async (req, res, next) => {
    try {
      const usuarioIdRaw = req.query.usuario_id;
      const usuarioId =
        usuarioIdRaw !== undefined ? idParam.parse(usuarioIdRaw) : undefined;
      const habits = await listarHabitos(db, usuarioId);

      const grouped = new Map<
        string,
        { category: string; total: number; done: number }
      >();
      for (const h of habits) {
        const category = 'General';
        const row = grouped.get(category) ?? { category, total: 0, done: 0 };
        row.total += 1;
        if (h.completado_hoy) row.done += 1;
        grouped.set(category, row);
      }

      res.json(Array.from(grouped.values()));
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const id = idParam.parse(req.params.id);
      const habit = await obtenerHabitoPorId(db, id);
      if (!habit) {
        res.status(404).json({ error: 'Hábito no encontrado' });
        return;
      }
      res.json(habit);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requireRole('admin'), async (req, res, next) => {
    try {
      const input = crearHabitoBody.parse(req.body);
      const habit = await crearHabito(db, input);
      res.status(201).json(habit);
    } catch (error) {
      next(error);
    }
  });

  router.put('/:id', requireRole('admin'), async (req, res, next) => {
    try {
      const id = idParam.parse(req.params.id);
      const input = actualizarHabitoBody.parse(req.body);
      const habit = await actualizarHabito(db, id, input);
      if (!habit) {
        res.status(404).json({ error: 'Hábito no encontrado' });
        return;
      }
      res.json(habit);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', requireRole('admin'), async (req, res, next) => {
    try {
      const id = idParam.parse(req.params.id);
      const removed = await eliminarHabito(db, id);
      res.status(removed ? 204 : 404).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}