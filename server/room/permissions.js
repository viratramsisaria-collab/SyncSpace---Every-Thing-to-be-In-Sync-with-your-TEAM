function getRole(room, socketId) {
  return (
    room.users.get(socketId)?.role ||
    "member"
  );
}

function isHost(room, socketId) {
  return (
    getRole(room, socketId) === "host"
  );
}

function isCoHost(room, socketId) {
  return (
    getRole(room, socketId) === "co-host"
  );
}

function isModerator(room, socketId) {
  const role =
    getRole(room, socketId);

  return (
    role === "host" ||
    role === "co-host"
  );
}

/*
 * ============================
 * ROOM PERMISSIONS
 * ============================
 */

function canManageRoles(
  room,
  socketId
) {
  return isHost(
    room,
    socketId
  );
}

function canTransferHost(
  room,
  socketId
) {
  return isHost(
    room,
    socketId
  );
}

/*
 * ============================
 * TASK PERMISSIONS
 * ============================
 */

/*
 * Only host and co-host can
 * create tasks.
 *
 * Members can only view
 * and move existing tasks.
 */
function canCreateTask(
  room,
  socketId
) {
  return (
    room.users.has(socketId) &&
    isModerator(
      room,
      socketId
    )
  );
}

/*
 * Only host and co-host can
 * edit task information.
 *
 * This includes:
 *
 * - title
 * - description
 * - assignees
 * - column when using
 *   the general update event
 */
function canUpdateTask(
  room,
  socketId,
  task
) {
  if (
    !room.users.has(socketId)
  ) {
    return false;
  }

  if (
    task.column === "done"
  ) {
    return false;
  }

  return isModerator(
    room,
    socketId
  );
}

/*
 * Members are allowed to
 * move tasks.
 *
 * Host and co-host can
 * also move tasks.
 *
 * Completed tasks remain
 * locked.
 */
function canMoveTask(
  room,
  socketId,
  task
) {
  if (
    !room.users.has(socketId)
  ) {
    return false;
  }

  if (
    task.column === "done"
  ) {
    return false;
  }

  return true;
}

/*
 * Only host and co-host can
 * delete tasks.
 */
function canDeleteTask(
  room,
  socketId,
  task
) {
  if (
    !room.users.has(socketId)
  ) {
    return false;
  }

  return isModerator(
    room,
    socketId
  );
}

/*
 * ============================
 * FILE PERMISSIONS
 * ============================
 *
 * For now collaborative
 * editing remains available
 * to every room member.
 */

function canCreateFile(
  room,
  socketId
) {
  return room.users.has(
    socketId
  );
}

function canUpdateFile(
  room,
  socketId
) {
  return room.users.has(
    socketId
  );
}

function canRenameFile(
  room,
  socketId
) {
  return room.users.has(
    socketId
  );
}

function canDeleteFile(
  room,
  socketId
) {
  return room.users.has(
    socketId
  );
}

module.exports = {
  getRole,

  isHost,
  isCoHost,
  isModerator,

  canManageRoles,
  canTransferHost,

  canCreateTask,
  canUpdateTask,
  canMoveTask,
  canDeleteTask,

  canCreateFile,
  canUpdateFile,
  canRenameFile,
  canDeleteFile,
};