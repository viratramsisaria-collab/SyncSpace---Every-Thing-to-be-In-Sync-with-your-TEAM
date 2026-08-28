function getUsers(room) {
  return Array.from(room.users.values());
}

function addUser(room, user) {
  room.users.set(user.socketId, user);
}

function removeUser(room, socketId) {
  const user = room.users.get(socketId);

  if (!user) {
    return null;
  }

  room.users.delete(socketId);

  return user;
}

function hasUsername(room, username) {
  const normalized = username.toLowerCase();

  return Array.from(room.users.values()).some(
    (user) => user.username.toLowerCase() === normalized
  );
}

module.exports = {
  getUsers,
  addUser,
  removeUser,
  hasUsername,
};