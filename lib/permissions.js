function canCreateTask(user) {
  return (
    user?.role === "host" ||
    user?.role === "co-host"
  );
}

function canMoveTask(user, task) {
  if (!user || !task) {
    return false;
  }

  if (task.column === "done") {
    return false;
  }

  return true;
}

function canEditTask(user, task) {
  return (
    user?.role === "host" ||
    user?.role === "co-host"
  );
}

function canDeleteTask(user, task) {
  return (
    user?.role === "host" ||
    user?.role === "co-host"
  );
}

function canManageRoles(user) {
  return user?.role === "host";
}

function canTransferHost(user) {
  return user?.role === "host";
}

module.exports = {
  canCreateTask,
  canMoveTask,
  canEditTask,
  canDeleteTask,
  canManageRoles,
  canTransferHost,
};
