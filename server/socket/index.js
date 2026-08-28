const { Server } = require("socket.io");

const { registerEvents } = require("./events");

function createSocketServer(httpServer) {
  const io = new Server(httpServer, {
    cors: {
      origin: true,
      credentials: true,
    },

    transports: ["websocket", "polling"],

    pingInterval: 25_000,
    pingTimeout: 20_000,

    maxHttpBufferSize: 1e6,
  });

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    registerEvents(io, socket);

    socket.on("error", (error) => {
      console.error(
        `Socket error [${socket.id}]`,
        error
      );
    });

    socket.on("disconnect", (reason) => {
      console.log(
        `Socket disconnected: ${socket.id} (${reason})`
      );
    });
  });

  return io;
}

module.exports = {
  createSocketServer,
};