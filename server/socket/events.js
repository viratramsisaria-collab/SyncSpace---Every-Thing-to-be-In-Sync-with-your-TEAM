const {
  EVENTS,
  ROOM_CONFIG,
} = require("../../lib/constants");

const {
  joinRoomSchema,
  sendMessageSchema,
  createTaskSchema,
  updateTaskSchema,
  fileSchema,
  updateFileSchema,
} = require("../../lib/validation");

const {
  createUser,
  createMessage,
  createTask,
  createFile,
  serializeRoom,
} = require("../../lib/room");

const {
  safeError,
} = require("../../lib/utils");

const roomManager = require("../room/room-manager");

const presence = require("../room/presence");

const state = require("../room/room-state");

function registerEvents(io, socket) {
  socket.on(EVENTS.ROOM_JOIN, (payload) => {
    try {
      const data = joinRoomSchema.parse(payload);

      let room = roomManager.get(data.roomId);

      if (!room) {
        room = roomManager.getOrCreate(data.roomId);
      }

      if (room.users.size >= ROOM_CONFIG.MAX_USERS) {
        socket.emit(EVENTS.ROOM_ERROR, {
          message: "This room is full.",
        });

        return;
      }

      if (presence.hasUsername(room, data.username)) {
        socket.emit(EVENTS.ROOM_ERROR, {
          message: "That username is already in use.",
        });

        return;
      }

      const user = createUser(
        socket.id,
        data.username
      );

      presence.addUser(room, user);

      socket.join(data.roomId);

      socket.data.roomId = data.roomId;
      socket.data.username = data.username;

      roomManager.touch(data.roomId);

      socket.emit(EVENTS.ROOM_JOINED, {
        room: serializeRoom(room),
        user,
      });

      socket.to(data.roomId).emit(EVENTS.USER_JOINED, user);

      io.to(data.roomId).emit(
        EVENTS.USERS_UPDATED,
        presence.getUsers(room)
      );
    } catch (error) {
      socket.emit(EVENTS.ROOM_ERROR, {
        message: safeError(error),
      });
    }
  });

  socket.on(EVENTS.MESSAGE_SEND, (payload) => {
    try {
      const data = sendMessageSchema.parse(payload);

      const room = roomManager.get(data.roomId);

      if (!room || !room.users.has(socket.id)) {
        return;
      }

      const message = createMessage(
        socket.data.username,
        data.content
      );

      state.addMessage(
        room,
        message,
        ROOM_CONFIG.MAX_MESSAGES
      );

      roomManager.touch(data.roomId);

      io.to(data.roomId).emit(
        EVENTS.MESSAGE_NEW,
        message
      );
    } catch (error) {
      socket.emit(EVENTS.ERROR, {
        message: safeError(error),
      });
    }
  });

  socket.on(EVENTS.TYPING_START, ({ roomId }) => {
    const room = roomManager.get(roomId);

    if (!room || !room.users.has(socket.id)) {
      return;
    }

    room.typingUsers.add(socket.id);

    socket.to(roomId).emit(
      EVENTS.TYPING_UPDATE,
      Array.from(room.typingUsers)
        .map((id) => room.users.get(id)?.username)
        .filter(Boolean)
    );
  });

  socket.on(EVENTS.TYPING_STOP, ({ roomId }) => {
    const room = roomManager.get(roomId);

    if (!room) {
      return;
    }

    room.typingUsers.delete(socket.id);

    socket.to(roomId).emit(
      EVENTS.TYPING_UPDATE,
      Array.from(room.typingUsers)
        .map((id) => room.users.get(id)?.username)
        .filter(Boolean)
    );
  });

  socket.on(EVENTS.TASK_CREATE, (payload) => {
    try {
      const data = createTaskSchema.parse(payload);

      const room = roomManager.get(data.roomId);

      if (!room || !room.users.has(socket.id)) {
        return;
      }

      const task = createTask(
        data.task,
        socket.data.username
      );

      if (
        !state.addTask(
          room,
          task,
          ROOM_CONFIG.MAX_TASKS
        )
      ) {
        socket.emit(EVENTS.ERROR, {
          message: "Task limit reached.",
        });

        return;
      }

      roomManager.touch(data.roomId);

      io.to(data.roomId).emit(
        EVENTS.TASKS_UPDATED,
        room.tasks
      );
    } catch (error) {
      socket.emit(EVENTS.ERROR, {
        message: safeError(error),
      });
    }
  });

  socket.on(EVENTS.TASK_UPDATE, (payload) => {
    try {
      const data = updateTaskSchema.parse(payload);

      const room = roomManager.get(data.roomId);

      if (!room || !room.users.has(socket.id)) {
        return;
      }

      const task = state.findTask(
        room,
        data.taskId
      );

      if (!task) {
        return;
      }

      Object.assign(task, data.updates);

      task.updatedAt = Date.now();
      task.updatedBy = socket.data.username;

      roomManager.touch(data.roomId);

      io.to(data.roomId).emit(
        EVENTS.TASKS_UPDATED,
        room.tasks
      );
    } catch (error) {
      socket.emit(EVENTS.ERROR, {
        message: safeError(error),
      });
    }
  });

  socket.on(EVENTS.TASK_DELETE, ({ roomId, taskId }) => {
    const room = roomManager.get(roomId);

    if (!room || !room.users.has(socket.id)) {
      return;
    }

    state.removeTask(room, taskId);

    roomManager.touch(roomId);

    io.to(roomId).emit(
      EVENTS.TASKS_UPDATED,
      room.tasks
    );
  });

  socket.on(EVENTS.FILE_CREATE, (payload) => {
    try {
      const data = fileSchema.parse(payload);

      const room = roomManager.get(data.roomId);

      if (!room || !room.users.has(socket.id)) {
        return;
      }

      const file = createFile(
        data.name,
        data.content,
        data.language,
        socket.data.username
      );

      if (
        !state.addFile(
          room,
          file,
          ROOM_CONFIG.MAX_FILES
        )
      ) {
        socket.emit(EVENTS.ERROR, {
          message: "File limit reached.",
        });

        return;
      }

      roomManager.touch(data.roomId);

      io.to(data.roomId).emit(
        EVENTS.FILES_UPDATED,
        Array.from(room.files.values())
      );
    } catch (error) {
      socket.emit(EVENTS.ERROR, {
        message: safeError(error),
      });
    }
  });

  socket.on(EVENTS.FILE_UPDATE, (payload) => {
    try {
      const data = updateFileSchema.parse(payload);

      const room = roomManager.get(data.roomId);

      if (!room || !room.users.has(socket.id)) {
        return;
      }

      const file = state.getFile(
        room,
        data.fileId
      );

      if (!file) {
        return;
      }

      file.content = data.content;
      file.updatedAt = Date.now();
      file.updatedBy = socket.data.username;

      roomManager.touch(data.roomId);

      io.to(data.roomId).emit(
        EVENTS.FILES_UPDATED,
        Array.from(room.files.values())
      );
    } catch (error) {
      socket.emit(EVENTS.ERROR, {
        message: safeError(error),
      });
    }
  });

  socket.on(EVENTS.FILE_RENAME, ({ roomId, fileId, name }) => {
    const room = roomManager.get(roomId);

    if (!room || !room.users.has(socket.id)) {
      return;
    }

    const file = state.getFile(room, fileId);

    if (!file) {
      return;
    }

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.length > ROOM_CONFIG.MAX_FILE_NAME_LENGTH
    ) {
      return;
    }

    file.name = name.trim();
    file.updatedAt = Date.now();
    file.updatedBy = socket.data.username;

    roomManager.touch(roomId);

    io.to(roomId).emit(
      EVENTS.FILES_UPDATED,
      Array.from(room.files.values())
    );
  });

  socket.on(EVENTS.FILE_DELETE, ({ roomId, fileId }) => {
    const room = roomManager.get(roomId);

    if (!room || !room.users.has(socket.id)) {
      return;
    }

    state.removeFile(room, fileId);

    roomManager.touch(roomId);

    io.to(roomId).emit(
      EVENTS.FILES_UPDATED,
      Array.from(room.files.values())
    );
  });

  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;

    if (!roomId) {
      return;
    }

    const room = roomManager.get(roomId);

    if (!room) {
      return;
    }

    const user = presence.removeUser(
      room,
      socket.id
    );

    room.typingUsers.delete(socket.id);

    roomManager.touch(roomId);

    if (user) {
      socket.to(roomId).emit(
        EVENTS.USER_LEFT,
        user
      );

      io.to(roomId).emit(
        EVENTS.USERS_UPDATED,
        presence.getUsers(room)
      );
    }
  });
}

module.exports = {
  registerEvents,
};