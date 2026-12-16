import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import path from "path";
import fs from "fs";

const PORT = Number(process.env.LOCAL_PG_PORT || 54329);
const DATA_DIR = path.resolve(process.cwd(), ".pgdata");

// Prevent abrupt client socket closes (e.g. dev server restart) from crashing PGlite
process.on("uncaughtException", (err) => {
  if ((err as NodeJS.ErrnoException)?.code === "ECONNRESET") return;
  console.error("[local-pg] Uncaught error:", err);
});

async function main() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new PGlite(DATA_DIR);
  await db.waitReady;

  const server = new PGLiteSocketServer({
    db,
    port: PORT,
    host: "127.0.0.1",
  });

  server.addEventListener("error", (e) => {
    console.warn("[local-pg] Socket event:", e);
  });

  await server.start();
  console.log(`SchemeScout local PostgreSQL (PGlite) listening on 127.0.0.1:${PORT}`);
  console.log(`Data directory: ${DATA_DIR}`);

  const shutdown = async () => {
    console.log("Shutting down local PostgreSQL...");
    await server.stop();
    await db.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start local PostgreSQL:", err);
  process.exit(1);
});
