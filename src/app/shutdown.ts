import type { Server } from "node:http";
import type { WriteStream } from "node:fs";

type ShutdownOptions = {
  server: Server;
  logStream?: WriteStream;
  flushPending?: () => Promise<void> | void;
};

export function registerGracefulShutdown({
  server,
  logStream,
  flushPending,
}: ShutdownOptions) {
  let shuttingDown = false;

  const onSignal = async (signal: NodeJS.Signals) => {
    if (shuttingDown) return;
    shuttingDown = true;

    console.log(`\n[${signal}] Cerrando servidor de forma ordenada...`);

    server.close(async () => {
      try {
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

        process.exit(0);
      } catch (error) {
        console.error("[shutdown] Error al cerrar:", error);
        process.exit(1);
      }
    });

    // Seguro por si alguna conexión queda colgada
    setTimeout(() => {
      console.error("[shutdown] Tiempo agotado, forzando salida.");
      process.exit(1);
    }, 10_000).unref();
  };

  process.on("SIGINT", () => {
    void onSignal("SIGINT");
  });

  process.on("SIGTERM", () => {
    void onSignal("SIGTERM");
  });
}