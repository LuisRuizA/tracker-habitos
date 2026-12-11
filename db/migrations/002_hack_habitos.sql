-- Migración 002: Modelo relacional de Hack Hábitos (Sprint 2 · H10.2)

CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  apodo VARCHAR(40) NOT NULL UNIQUE,
  avatar_pieza VARCHAR(16) NOT NULL DEFAULT 'king'
    CHECK (avatar_pieza IN ('king', 'queen', 'rook', 'bishop', 'knight', 'pawn')),
  bando_preferido CHAR(1) NOT NULL DEFAULT 'w'
    CHECK (bando_preferido IN ('w', 'b')),
  racha_dias INTEGER NOT NULL DEFAULT 0
    CHECK (racha_dias >= 0),
  tiempo_segundos INTEGER NOT NULL DEFAULT 0
    CHECK (tiempo_segundos >= 0),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS habitos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL
    REFERENCES usuarios(id) ON DELETE CASCADE,
  titulo VARCHAR(100) NOT NULL
    CHECK (char_length(trim(titulo)) > 0),
  completado_hoy BOOLEAN NOT NULL DEFAULT FALSE,
  ultima_fecha DATE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS etiquetas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(40) NOT NULL UNIQUE
    CHECK (char_length(trim(nombre)) > 0),
  color_hex VARCHAR(7) NOT NULL DEFAULT '#10b981'
    CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$')
);

CREATE TABLE IF NOT EXISTS habito_etiquetas (
  habito_id INTEGER NOT NULL
    REFERENCES habitos(id) ON DELETE CASCADE,
  etiqueta_id INTEGER NOT NULL
    REFERENCES etiquetas(id) ON DELETE CASCADE,
  PRIMARY KEY (habito_id, etiqueta_id)
);

CREATE TABLE IF NOT EXISTS partidas_ajedrez (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL
    REFERENCES usuarios(id) ON DELETE CASCADE,
  tablero_json JSONB NOT NULL,
  jugadas_total INTEGER NOT NULL DEFAULT 0
    CHECK (jugadas_total >= 0),
  en_curso BOOLEAN NOT NULL DEFAULT TRUE,
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS movimientos_ajedrez (
  id SERIAL PRIMARY KEY,
  partida_id INTEGER NOT NULL
    REFERENCES partidas_ajedrez(id) ON DELETE CASCADE,
  turno_numero INTEGER NOT NULL
    CHECK (turno_numero >= 1),
  bando CHAR(1) NOT NULL
    CHECK (bando IN ('w', 'b')),
  origen VARCHAR(4) NOT NULL,
  destino VARCHAR(4) NOT NULL,
  captura BOOLEAN NOT NULL DEFAULT FALSE,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_partida_turno UNIQUE (partida_id, turno_numero)
);

CREATE INDEX IF NOT EXISTS idx_habitos_usuario_id ON habitos(usuario_id);
CREATE INDEX IF NOT EXISTS idx_partidas_usuario_id ON partidas_ajedrez(usuario_id);
CREATE INDEX IF NOT EXISTS idx_movimientos_partida_id ON movimientos_ajedrez(partida_id);