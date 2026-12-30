import { createApp } from "./create-app.ts";
import { registerGracefulShutdown } from "./shutdown.ts";
import { loadConfig } from "../shared/config.ts";
import { createPool } from "../shared/db.ts";
import { logger } from "../shared/logger.ts";

const config = loadConfig();
const pool = createPool(config.databaseUrl);
const app = createApp({ pool });

const server = app.listen(config.port, () => {
  logger.info(`API escuchando en http://localhost:${config.port}`);
});

let poolClosed = false;

registerGracefulShutdown({
  server,
  flushPending: async () => {
    if (poolClosed) return;
    poolClosed = true;
    await pool.end();
  },
});

logger.info("Cierre limpio: conexiones y servidor cerrados.");