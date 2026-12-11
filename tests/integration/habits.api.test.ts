import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../../src/app/create-app.js';
import { createPool } from '../../src/shared/db.js';

try {
    process.loadEnvFile('.env');
} catch {
    // En CI no hay .env
}

const pool = createPool(process.env.TEST_DATABASE_URL ?? '');
const app = createApp({ pool });

let usuarioIdPrueba: number;

beforeEach(async () => {
    const { rows } = await pool.query<{ tablename: string }>(`
    SELECT tablename
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename <> 'tasks'
  `);

    if (rows.length > 0) {
        const tables = rows.map((r) => `"${r.tablename}"`).join(', ');
        await pool.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY CASCADE`);
    }

    const res = await pool.query<{ id: number }>(
        `INSERT INTO usuarios (apodo)
     VALUES ($1)
     RETURNING id`,
        ['luis_prueba']
    );
    usuarioIdPrueba = res.rows[0].id;
});

afterAll(async () => {
    await pool.end();
});

describe('API /api/habits', () => {
    it('crea un hábito y lo devuelve en la lista', async () => {
        const created = await request(app)
            .post('/api/habits')
            .send({ usuario_id: usuarioIdPrueba, titulo: 'Leer 20 páginas' });

        expect(created.status).toBe(201);
        expect(created.body).toMatchObject({
            usuario_id: usuarioIdPrueba,
            titulo: 'Leer 20 páginas',
        });

        const list = await request(app).get('/api/habits');
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
        expect(list.body[0].titulo).toBe('Leer 20 páginas');
    });

    it('obtiene un hábito por id y responde 404 si no existe', async () => {
        const created = await request(app)
            .post('/api/habits')
            .send({ usuario_id: usuarioIdPrueba, titulo: 'Entrenar 30 min' });

        const habitId = created.body.id;

        const found = await request(app).get(`/api/habits/${habitId}`);
        expect(found.status).toBe(200);
        expect(found.body.id).toBe(habitId);

        const missing = await request(app).get('/api/habits/999999');
        expect(missing.status).toBe(404);
    });

    it('rechaza un título vacío con 400', async () => {
        const bad = await request(app)
            .post('/api/habits')
            .send({ usuario_id: usuarioIdPrueba, titulo: '   ' });

        expect(bad.status).toBe(400);
    });

    it('edita un hábito existente', async () => {
        const created = await request(app)
            .post('/api/habits')
            .send({ usuario_id: usuarioIdPrueba, titulo: 'Meditar 5 min' });

        const habitId = created.body.id;

        const updated = await request(app)
            .put(`/api/habits/${habitId}`)
            .send({ titulo: 'Meditar 15 min', completado_hoy: true });

        expect(updated.status).toBe(200);
        expect(updated.body).toMatchObject({
            id: habitId,
            titulo: 'Meditar 15 min',
            completado_hoy: true,
        });
    });

    it('elimina un hábito y luego responde 404', async () => {
        const created = await request(app)
            .post('/api/habits')
            .send({ usuario_id: usuarioIdPrueba, titulo: 'Hábito temporal' });

        const habitId = created.body.id;

        const del = await request(app).delete(`/api/habits/${habitId}`);
        expect(del.status).toBe(204);

        const check = await request(app).get(`/api/habits/${habitId}`);
        expect(check.status).toBe(404);
    });

    it('no permite inyección SQL en el título: se guarda literal sin alterar la tabla', async () => {
        const malicious = "x'); DROP TABLE habitos; --";
        const res = await request(app)
            .post('/api/habits')
            .send({ usuario_id: usuarioIdPrueba, titulo: malicious });

        expect(res.status).toBe(201);
        expect(res.body.titulo).toBe(malicious);

        const list = await request(app).get('/api/habits');
        expect(list.status).toBe(200);
        expect(list.body).toHaveLength(1);
    });
});