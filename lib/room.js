const { createId } = require("./utils");
const { TASK_COLUMNS } = require("./constants");

function createRoomState(roomId) {
  return {
    id: roomId,

    createdAt: Date.now(),
    lastActivityAt: Date.now(),

    users: new Map(),

    messages: [],

    tasks: [],

    files: new Map(),

    typingUsers: new Set(),
  };
}

function createUser(socketId, username) {
  return {
    socketId,
    username,
    joinedAt: Date.now(),
  };
}

function createMessage(username, content) {
  return {
    id: createId("msg"),
    username,
    content,
    createdAt: Date.now(),
  };
}

function createTask(data, username) {
  return {
    id: createId("task"),
    title: data.title,
    description: data.description || "",
    column: data.column || TASK_COLUMNS.TODO,
    createdBy: username,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function createFile(name, content = "", language = "plaintext", username) {
  return {
    id: createId("file"),
    name,
    content,
    language,
    createdBy: username,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    updatedBy: username,
  };
}

function serializeRoom(room) {
  return {
    id: room.id,
    users: Array.from(room.users.values()),
    messages: room.messages,
    tasks: room.tasks,
    files: Array.from(room.files.values()),
  };
}

module.exports = {
  createRoomState,
  createUser,
  createMessage,
  createTask,
  createFile,
  serializeRoom,
};