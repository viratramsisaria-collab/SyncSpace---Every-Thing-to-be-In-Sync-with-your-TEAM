const ROOM_CONFIG = {
  MAX_USERS: 50,
  MAX_MESSAGES: 200,
  MAX_TASKS: 100,
  MAX_FILES: 100,

  MAX_FILE_SIZE: 500_000,

  MAX_USERNAME_LENGTH: 24,
  MAX_ROOM_ID_LENGTH: 40,

  MAX_MESSAGE_LENGTH: 2_000,

  MAX_TASK_TITLE_LENGTH: 100,
  MAX_TASK_DESCRIPTION_LENGTH: 500,
  MAX_TASK_ASSIGNEES: 50,

  MAX_FILE_NAME_LENGTH: 100,
  MAX_FILE_CONTENT_LENGTH: 500_000,

  MAX_TASK_HISTORY: 100,
  MAX_ACTIVITY: 100,

  ROOM_EXPIRY_MS: 1000 * 60 * 60 * 6,
};

const EVENTS = {
  ROOM_JOIN: "room:join",
  ROOM_JOINED: "room:joined",
  ROOM_LEFT: "room:left",
  ROOM_ERROR: "room:error",

  USER_JOINED: "user:joined",
  USER_LEFT: "user:left",
  USERS_UPDATED: "users:updated",

  ROOM_ACCESS_UPDATE: "room:access:update",
  ROOM_ACCESS_UPDATED: "room:access:updated",

  MESSAGE_SEND: "message:send",
  MESSAGE_NEW: "message:new",

  ROLE_UPDATE: "role:update",

  HOST_TRANSFER: "host:transfer",
  HOST_TRANSFERRED: "host:transferred",

  ROLE_UPDATED: "role:updated",
  ROLE_ERROR: "role:error",

  TYPING_START: "typing:start",
  TYPING_STOP: "typing:stop",
  TYPING_UPDATE: "typing:update",

  TASK_CREATE: "task:create",
  TASK_UPDATE: "task:update",
  TASK_DELETE: "task:delete",
  TASK_MOVE: "task:move",
  TASKS_UPDATED: "tasks:updated",

  TASK_GET: "task:get",
  TASK_DATA: "task:data",

  TASK_HISTORY_GET: "task:history:get",
  TASK_HISTORY: "task:history",

  FILE_CREATE: "file:create",
  FILE_UPDATE: "file:update",
  FILE_RENAME: "file:rename",
  FILE_DELETE: "file:delete",
  FILE_SELECT: "file:select",
  FILES_UPDATED: "files:updated",

  BOARD_ACTIVITY: "board:activity",
  BOARD_ACTIVITY_UPDATED: "board:activity-updated",

  ROOM_STATE: "room:state",
  ROOM_LEAVE: "room:leave",

  TASK_ACTIVITY: "task:activity",

  ERROR: "error",
};

const MODES = {
  CHAT: "chat",
  BOARD: "board",
  CODE: "code",
};

const TASK_COLUMNS = {
  TODO: "todo",
  IN_PROGRESS: "in-progress",
  DONE: "done",
};

module.exports = {
  ROOM_CONFIG,
  EVENTS,
  MODES,
  TASK_COLUMNS,
};