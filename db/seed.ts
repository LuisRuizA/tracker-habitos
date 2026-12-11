// Datos de prueba (historia H10.3). Ejecuta: npm run seed
//
// Carga exactamente 10.000 registros de prueba distribuidos en el modelo de
// Hack Hábitos (usuarios, etiquetas, habitos y habito_etiquetas) de forma
// reproducible usando una transacción y generate_series.

import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Falta DATABASE_URL. Copia .env.example a .env.');
  process.exit(1);
}

const TOTAL_USUARIOS = 50;
const TOTAL_HABITOS = 4944;
const TOTAL_RELACIONES = 5000;
const TOTAL_REGISTROS = TOTAL_USUARIOS + 6 + TOTAL_HABITOS + TOTAL_RELACIONES; // 10.000

const client = new pg.Client({ connectionString: url });
await client.connect();

try {
  await client.query('BEGIN');

  await client.query(`
    TRUNCATE TABLE
      movimientos_ajedrez,
      partidas_ajedrez,
      habito_etiquetas,
      etiquetas,
      habitos,
      usuarios
    RESTART IDENTITY CASCADE
  `);

  await client.query(
    `
    INSERT INTO usuarios (apodo, avatar_pieza, bando_preferido, racha_dias, tiempo_segundos)
    SELECT
      'jugador_' || n,
      (ARRAY['king', 'queen', 'rook', 'bishop', 'knight', 'pawn'])[(n % 6) + 1],
      CASE WHEN n % 2 = 0 THEN 'b' ELSE 'w' END,
      n % 30,
      (n % 12) * 10
    FROM generate_series(1, $1::int) AS n
    `,
    [TOTAL_USUARIOS]
  );

  await client.query(`
    INSERT INTO etiquetas (nombre, color_hex) VALUES
      ('Ejercicio', '#10b981'),
      ('Salud', '#06b6d4'),
      ('Dormir', '#6366f1'),
      ('Leer', '#f59e0b'),
      ('Estudio', '#ec4899'),
      ('Otro', '#8b5cf6')
  `);

  await client.query(
    `
    INSERT INTO habitos (usuario_id, titulo, completado_hoy, ultima_fecha, creado_en)
    SELECT
      ((n - 1) % $1::int) + 1,
      'Hábito de prueba #' || n,
      n % 2 = 0,
      CASE WHEN n % 2 = 0 THEN CURRENT_DATE ELSE CURRENT_DATE - INTERVAL '1 day' END,
      NOW() - ((n % 1440) || ' minutes')::interval
    FROM generate_series(1, $2::int) AS n
    `,
    [TOTAL_USUARIOS, TOTAL_HABITOS]
  );

  await client.query(
    `
    INSERT INTO habito_etiquetas (habito_id, etiqueta_id)
    SELECT
      ((n - 1) % $1::int) + 1,
      ((n - 1) % 6) + 1
    FROM generate_series(1, $2::int) AS n
    ON CONFLICT (habito_id, etiqueta_id) DO NOTHING
    `,
    [TOTAL_HABITOS, TOTAL_RELACIONES]
  );

  await client.query('COMMIT');
  console.log(
    `Listo: ${TOTAL_REGISTROS.toLocaleString('es-VE')} registros de prueba insertados.`
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error('No se pudieron cargar los datos:', (error as Error).message);
  process.exit(1);
} finally {
  await client.end();
}
