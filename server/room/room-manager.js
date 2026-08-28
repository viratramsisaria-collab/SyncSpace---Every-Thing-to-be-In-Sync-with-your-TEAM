const { createRoomState } = require("../../lib/room");
const { ROOM_CONFIG } = require("../../lib/constants");

class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  has(roomId) {
    return this.rooms.has(roomId);
  }

  get(roomId) {
    return this.rooms.get(roomId);
  }

  getOrCreate(roomId) {
    let room = this.rooms.get(roomId);

    if (!room) {
      room = createRoomState(roomId);
      this.rooms.set(roomId, room);
    }

    room.lastActivityAt = Date.now();

    return room;
  }

  delete(roomId) {
    return this.rooms.delete(roomId);
  }

  touch(roomId) {
    const room = this.rooms.get(roomId);

    if (room) {
      room.lastActivityAt = Date.now();
    }
  }

  cleanup() {
    const expiry = Date.now() - ROOM_CONFIG.ROOM_EXPIRY_MS;

    for (const [roomId, room] of this.rooms.entries()) {
      if (
        room.users.size === 0 &&
        room.lastActivityAt < expiry
      ) {
        this.rooms.delete(roomId);
      }
    }
  }

  stats() {
    let users = 0;

    for (const room of this.rooms.values()) {
      users += room.users.size;
    }

    return {
      rooms: this.rooms.size,
      users,
    };
  }
}

module.exports = new RoomManager();