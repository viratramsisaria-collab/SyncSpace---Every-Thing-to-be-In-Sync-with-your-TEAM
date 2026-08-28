const http = require("http");

const next = require("next");

const { createSocketServer } = require("./server/socket");

const PORT = Number(process.env.PORT) || 3000;

const dev = process.env.NODE_ENV !== "production";

const hostname = "0.0.0.0";

async function startServer() {
  const app = next({
    dev,
    hostname,
    port: PORT,
  });

  const handle = app.getRequestHandler();

  await app.prepare();

  const httpServer = http.createServer(
    (req, res) => {
      handle(req, res);
    }
  );

  const io = createSocketServer(httpServer);

  setInterval(() => {
    const roomManager = require("./server/room/room-manager");

    roomManager.cleanup();
  }, 1000 * 60 * 10);

  httpServer.listen(PORT, hostname, () => {
    console.log("");
    console.log("=================================");
    console.log("       SYNCPACE SERVER");
    console.log("=================================");
    console.log(`HTTP:      http://localhost:${PORT}`);
    console.log(`Socket.IO: Ready`);
    console.log(`Environment: ${dev ? "development" : "production"}`);
    console.log("");
  });

  process.on("SIGTERM", () => {
    console.log("SIGTERM received. Shutting down...");

    io.close(() => {
      httpServer.close(() => {
        process.exit(0);
      });
    });
  });

  process.on("SIGINT", () => {
    console.log("SIGINT received. Shutting down...");

    io.close(() => {
      httpServer.close(() => {
        process.exit(0);
      });
    });
  });
}

startServer().catch((error) => {
  console.error("Failed to start SyncSpace:", error);
  process.exit(1);
});