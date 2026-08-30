const {
  createId,
} = require("./utils");

const {
  TASK_COLUMNS,
} = require("./constants");

function createRoomState(roomId) {
  return {
    id: roomId,

    createdAt: Date.now(),
    lastActivityAt: Date.now(),

    /*
     * Room access control.
     *
     * open       = anyone with the room ID can join
     * restricted = only usernames in allowedUsers can join
     */
    accessMode: "open",

    users: new Map(),

    // Usernames allowed to enter a restricted room.
    allowedUsers: new Set(),

    messages: [],

    tasks: [],

    deletedTasks: new Map(),

    files: new Map(),

    typingUsers: new Set(),

    activity: [],
  };
}

function createUser(
  socketId,
  username,
  role = "member"
) {
  return {
    socketId,
    username,
    role,
    joinedAt: Date.now(),
  };
}

function createMessage(
  username,
  content
) {
  return {
    id: createId("msg"),
    username,
    content,
    createdAt: Date.now(),
  };
}

function createTask(
  data,
  username
) {
  const now = Date.now();

  return {
    id: createId("task"),

    title: data.title,

    description:
      data.description || "",

    column:
      data.column ||
      TASK_COLUMNS.TODO,

    assignees:
      Array.isArray(data.assignees)
        ? [...new Set(data.assignees)]
        : [],

    createdBy: username,

    createdAt: now,

    updatedAt: now,

    updatedBy: username,

    history: [
      {
        id: createId("history"),
        type: "created",
        username,
        createdAt: now,
        details: {
          title: data.title,
        },
      },
    ],
  };
}

function createFile(
  name,
  content = "",
  language = "plaintext",
  username
) {
  const now = Date.now();

  return {
    id: createId("file"),
    name,
    content,
    language,
    createdBy: username,
    createdAt: now,
    updatedAt: now,
    updatedBy: username,
  };
}

function serializeTask(task) {
  return {
    ...task,
    history: task.history || [],
  };
}

function serializeRoom(room) {
  return {
    id: room.id,

    accessMode:
      room.accessMode || "open",

    users:
      Array.from(
        room.users.values()
      ),

    allowedUsers:
      Array.from(
        room.allowedUsers || []
      ),

    messages: room.messages,

    tasks:
      room.tasks.map(
        serializeTask
      ),

    files:
      Array.from(
        room.files.values()
      ),

    activity: room.activity,
  };
}

module.exports = {
  createRoomState,
  createUser,
  createMessage,
  createTask,
  createFile,
  serializeTask,
  serializeRoom,
};
