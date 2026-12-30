import type { Server } from "node:http";
import type { WriteStream } from "node:fs";

type ShutdownOptions = {
  server: Server;
  logStream?: WriteStream;
  flushPending?: () => Promise<void> | void;
  timeoutMs?: number;
};

export function registerGracefulShutdown({
  server,
  logStream,
  flushPending,
  timeoutMs = 10_000,
}: ShutdownOptions) {
  let shuttingDown = false;

  const onSignal = async (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`\n[${signal}] Cerrando servidor de forma ordenada...`);

    const forceTimer = setTimeout(() => {
      console.error("[shutdown] Tiempo agotado, forzando salida.");
      process.exit(1);
    }, timeoutMs);
    forceTimer.unref();

    const serverWithClose = server as Server & {
      closeIdleConnections?: () => void;
    };
    serverWithClose.closeIdleConnections?.();

    server.close(async (closeErr) => {
      try {
        if (closeErr) {
          console.error("[shutdown] Error al cerrar HTTP:", closeErr);
        }

        if (flushPending) {
          await flushPending();
          console.log("[shutdown] Datos pendientes guardados.");
        }

        if (logStream && !logStream.closed) {
          await new Promise<void>((resolve) => {
            logStream.end(() => resolve());
          });
          console.log("[shutdown] Log cerrado correctamente.");
        }

        clearTimeout(forceTimer);
        process.exit(closeErr ? 1 : 0);
      } catch (error) {
        clearTimeout(forceTimer);
        console.error("[shutdown] Error al cerrar:", error);
        process.exit(1);
      }
    });
  };

  process.on("SIGINT", () => {
    void onSignal("SIGINT");
  });

  process.on("SIGTERM", () => {
    void onSignal("SIGTERM");
  });
}