#!/bin/sh
# Se ejecuta al arrancar el contenedor.
set -e

# 1. Aplica las migraciones pendientes.
node db/migrate.ts

# 2. Arranca el servidor compilado desde dist/ (con fallback a src/ si no existe dist/).
if [ -f "dist/app/server.js" ]; then
  exec node dist/app/server.js
fi

exec node src/app/server.ts