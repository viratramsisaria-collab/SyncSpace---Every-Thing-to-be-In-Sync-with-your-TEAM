function addMessage(room, message, maxMessages) {
  room.messages.push(message);

  if (room.messages.length > maxMessages) {
    room.messages.splice(
      0,
      room.messages.length - maxMessages
    );
  }
}

function addTask(room, task, maxTasks) {
  if (room.tasks.length >= maxTasks) {
    return false;
  }

  room.tasks.push(task);

  return true;
}

function findTask(room, taskId) {
  return room.tasks.find((task) => task.id === taskId);
}

function removeTask(room, taskId) {
  const index = room.tasks.findIndex(
    (task) => task.id === taskId
  );

  if (index === -1) {
    return null;
  }

  return room.tasks.splice(index, 1)[0];
}

function addFile(room, file, maxFiles) {
  if (room.files.size >= maxFiles) {
    return false;
  }

  room.files.set(file.id, file);

  return true;
}

function getFile(room, fileId) {
  return room.files.get(fileId);
}

function removeFile(room, fileId) {
  return room.files.delete(fileId);
}

module.exports = {
  addMessage,
  addTask,
  findTask,
  removeTask,
  addFile,
  getFile,
  removeFile,
};