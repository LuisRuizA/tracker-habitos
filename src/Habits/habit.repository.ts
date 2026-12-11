import type pg from 'pg';
import type {
    ActualizarHabitoInput,
    CrearHabitoInput,
    Habito,
} from './habit.model.js';

export async function listarHabitos(
    db: pg.Pool | pg.Client,
    usuarioId?: number
): Promise<Habito[]> {
    if (typeof usuarioId === 'number') {
        const res = await db.query<Habito>(
            `SELECT id, usuario_id, titulo, completado_hoy, ultima_fecha::text AS ultima_fecha, creado_en::text AS creado_en
       FROM habitos
       WHERE usuario_id = $1
       ORDER BY id ASC`,
            [usuarioId]
        );
        return res.rows;
    }

    const res = await db.query<Habito>(
        `SELECT id, usuario_id, titulo, completado_hoy, ultima_fecha::text AS ultima_fecha, creado_en::text AS creado_en
     FROM habitos
     ORDER BY id ASC`
    );
    return res.rows;
}

export async function obtenerHabitoPorId(
    db: pg.Pool | pg.Client,
    id: number
): Promise<Habito | null> {
    const res = await db.query<Habito>(
        `SELECT id, usuario_id, titulo, completado_hoy, ultima_fecha::text AS ultima_fecha, creado_en::text AS creado_en
     FROM habitos
     WHERE id = $1`,
        [id]
    );
    return res.rows[0] ?? null;
}

export async function crearHabito(
    db: pg.Pool | pg.Client,
    input: CrearHabitoInput
): Promise<Habito> {
    const res = await db.query<Habito>(
        `INSERT INTO habitos (usuario_id, titulo)
     VALUES ($1, $2)
     RETURNING id, usuario_id, titulo, completado_hoy, ultima_fecha::text AS ultima_fecha, creado_en::text AS creado_en`,
        [input.usuario_id, input.titulo.trim()]
    );
    return res.rows[0];
}

export async function actualizarHabito(
    db: pg.Pool | pg.Client,
    id: number,
    input: ActualizarHabitoInput
): Promise<Habito | null> {
    const res = await db.query<Habito>(
        `UPDATE habitos
     SET
       titulo = COALESCE($2, titulo),
       completado_hoy = COALESCE($3, completado_hoy),
       ultima_fecha = COALESCE($4::date, ultima_fecha)
     WHERE id = $1
     RETURNING id, usuario_id, titulo, completado_hoy, ultima_fecha::text AS ultima_fecha, creado_en::text AS creado_en`,
        [
            id,
            input.titulo !== undefined ? input.titulo.trim() : null,
            input.completado_hoy !== undefined ? input.completado_hoy : null,
            input.ultima_fecha !== undefined ? input.ultima_fecha : null,
        ]
    );
    return res.rows[0] ?? null;
}

export async function eliminarHabito(
    db: pg.Pool | pg.Client,
    id: number
): Promise<boolean> {
    const res = await db.query(
        `DELETE FROM habitos
     WHERE id = $1`,
        [id]
    );
    return (res.rowCount ?? 0) > 0;
}