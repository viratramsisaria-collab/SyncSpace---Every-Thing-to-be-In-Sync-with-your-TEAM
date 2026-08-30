const {
  EVENTS,
  ROOM_CONFIG,
  TASK_COLUMNS,
} = require("../../lib/constants");

const {
  joinRoomSchema,
  sendMessageSchema,
  createTaskSchema,
  updateTaskSchema,
  taskRequestSchema,
  fileSchema,
  updateFileSchema,
  roleUpdateSchema,
  hostTransferSchema,
  roomAccessUpdateSchema,
} = require("../../lib/validation");

const {
  createUser,
  createMessage,
  createTask,
  createFile,
  serializeRoom,
  serializeTask,
} = require("../../lib/room");

const {
  safeError,
  createId,
} = require("../../lib/utils");

const {
  canCreateTask,
  canMoveTask,
  canEditTask,
  canDeleteTask,
  canManageRoles,
  canTransferHost,
} = require("../../lib/permissions");

const roomManager =
  require("../room/room-manager");

const presence =
  require("../room/presence");

const state =
  require("../room/room-state");


function registerEvents(io, socket) {

  /*
   * ============================
   * TASK ACTIVITY
   * ============================
   */

  function addTaskActivity(
    room,
    data
  ) {
    const activity = {
      id: createId("activity"),

      type: data.type,

      username:
        socket.data.username,

      taskId:
        data.taskId || null,

      taskTitle:
        data.taskTitle || null,

      from:
        data.from || null,

      to:
        data.to || null,

      createdAt: Date.now(),
    };

    state.addActivity(
      room,
      activity,
      ROOM_CONFIG.MAX_ACTIVITY
    );

    io.to(room.id).emit(
      EVENTS.TASK_ACTIVITY,
      activity
    );
  }


  /*
   * ============================
   * TASK HISTORY
   * ============================
   */

  function addHistory(
    task,
    type,
    details = {}
  ) {
    state.addTaskHistory(
      task,
      {
        id: createId("history"),

        type,

        username:
          socket.data.username,

        createdAt:
          Date.now(),

        details,
      },

      ROOM_CONFIG.MAX_TASK_HISTORY
    );
  }


  /*
   * ============================
   * JOIN ROOM
   * ============================
   */

  socket.on(
    EVENTS.ROOM_JOIN,
    (payload) => {

      console.log("[ROOM JOIN REQUEST]", {
  socketId: socket.id,
  username: payload?.username,
  roomId: payload?.roomId,
  accessMode: payload?.accessMode,
  allowedUsers: payload?.allowedUsers,
});

      try {

        const data =
          joinRoomSchema.parse(
            payload
          );


        let room =
          roomManager.get(
            data.roomId
          );


        const isNewRoom =
          !room;


        /*
         * ============================
         * CREATE ROOM
         * ============================
         */

        if (!room) {
          room =
            roomManager.getOrCreate(
              data.roomId
            );


          /*
           * The first user controls
           * the initial room access.
           *
           * Defaults to open.
           */

          room.accessMode =
            data.accessMode ===
            "restricted"
              ? "restricted"
              : "open";


          room.allowedUsers =
            new Set(
              Array.isArray(
                data.allowedUsers
              )
                ? data.allowedUsers
                : []
            );
        }


        /*
         * ============================
         * ROOM CAPACITY
         * ============================
         */

        if (
          room.users.size >=
          ROOM_CONFIG.MAX_USERS
        ) {
          socket.emit(
            EVENTS.ROOM_ERROR,
            {
              message:
                "This room is full.",
            }
          );

          return;
        }


        /*
         * ============================
         * ROOM ACCESS CONTROL
         * ============================
         *
         * Existing restricted rooms
         * only allow usernames from
         * the room allowlist.
         *
         * The host is always allowed.
         */

        if (
          !isNewRoom &&
          room.accessMode ===
            "restricted"
        ) {

          const normalizedUsername =
            data.username
              .trim()
              .toLowerCase();


          const isAllowed =
            Array.from(
              room.allowedUsers ||
                []
            ).some(
              (allowedUsername) =>
                allowedUsername
                  .toLowerCase() ===
                normalizedUsername
            );


          const existingHost =
            presence.getHost(
              room
            );


          const isExistingHost =
            existingHost &&
            existingHost.username
              .toLowerCase() ===
              normalizedUsername;


          if (
            !isAllowed &&
            !isExistingHost
          ) {

            socket.emit(
              EVENTS.ROOM_ERROR,
              {
                message:
                  "You are not allowed to join this room.",
              }
            );

            return;
          }
        }


        /*
         * ============================
         * DUPLICATE USERNAME
         * ============================
         */

        if (
          presence.hasUsername(
            room,
            data.username
          )
        ) {

          socket.emit(
            EVENTS.ROOM_ERROR,
            {
              message:
                "That username is already in use.",
            }
          );

          return;
        }


        /*
         * ============================
         * CREATE USER
         * ============================
         */

        const user =
          createUser(
            socket.id,
            data.username,

            room.users.size === 0
              ? "host"
              : "member"
          );


        /*
         * ============================
         * HOST ALWAYS ALLOWED
         * ============================
         */

        if (
          user.role === "host"
        ) {

          if (
            !room.allowedUsers
          ) {
            room.allowedUsers =
              new Set();
          }

          room.allowedUsers.add(
            user.username
          );
        }


        /*
         * ============================
         * ADD USER
         * ============================
         */

        presence.addUser(
          room,
          user
        );


        /*
         * ============================
         * SOCKET ROOM
         * ============================
         */

        socket.join(
          data.roomId
        );


        socket.data.roomId =
          data.roomId;

        socket.data.username =
          data.username;

        socket.data.role =
          user.role;


        roomManager.touch(
          data.roomId
        );


        /*
         * ============================
         * SEND ROOM STATE
         * ============================
         */

        socket.emit(
          EVENTS.ROOM_JOINED,
          {
            room:
              serializeRoom(
                room
              ),

            user,
          }
        );


        /*
         * ============================
         * BROADCAST USER JOIN
         * ============================
         */

        socket
          .to(data.roomId)
          .emit(
            EVENTS.USER_JOINED,
            user
          );


        /*
         * ============================
         * UPDATE USER LIST
         * ============================
         */

        io.to(data.roomId).emit(
          EVENTS.USERS_UPDATED,
          presence.getUsers(
            room
          )
        );

      } catch (error) {

        socket.emit(
          EVENTS.ROOM_ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * ROOM ACCESS UPDATE
   * ============================
   *
   * ONLY THE HOST CAN CHANGE
   * ROOM ACCESS.
   *
   * This allows the host to add
   * someone while already inside
   * the room.
   */

  socket.on(
    EVENTS.ROOM_ACCESS_UPDATE,
    (payload) => {
      try {

        const data =
          roomAccessUpdateSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );

          console.log("[ROOM STATE BEFORE JOIN]", {
  roomId: data.roomId,
  exists: !!room,
  accessMode: room?.accessMode,
  allowedUsers: room
    ? Array.from(room.allowedUsers || [])
    : [],
  currentUsers: room
    ? Array.from(room.users.values()).map(
        (user) => user.username
      )
    : [],
});


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const currentUser =
          room.users.get(
            socket.id
          );


        /*
         * ONLY HOST
         */

        if (
          currentUser.role !==
          "host"
        ) {

          socket.emit(
            EVENTS.ROOM_ERROR,
            {
              message:
                "Only the host can manage room access.",
            }
          );

          return;
        }


        /*
         * ACCESS MODE
         */

        room.accessMode =
          data.accessMode ===
          "restricted"
            ? "restricted"
            : "open";


        /*
         * NORMALIZE USERNAMES
         *
         * Case-insensitive
         * deduplication.
         */

        const normalized =
          new Map();


        for (
          const username of
          data.allowedUsers || []
        ) {

          const clean =
            username.trim();


          if (!clean) {
            continue;
          }


          normalized.set(
            clean.toLowerCase(),
            clean
          );
        }


        /*
         * HOST MUST ALWAYS REMAIN
         * IN THE ALLOWLIST.
         */

        normalized.set(
          currentUser.username
            .toLowerCase(),

          currentUser.username
        );


        room.allowedUsers =
          new Set(
            normalized.values()
          );


        roomManager.touch(
          data.roomId
        );


        /*
         * SEND NEW ACCESS STATE
         * TO EVERYONE IN THE ROOM.
         */

        io.to(data.roomId).emit(
          EVENTS.ROOM_ACCESS_UPDATED,
          {
            accessMode:
              room.accessMode,

            allowedUsers:
              Array.from(
                room.allowedUsers
              ),
          }
        );

      } catch (error) {

        socket.emit(
          EVENTS.ROOM_ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * ROLE UPDATE
   * ============================
   */

  socket.on(
    EVENTS.ROLE_UPDATE,
    (payload) => {
      try {

        const data =
          roleUpdateSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const currentUser =
          room.users.get(
            socket.id
          );


        /*
         * ONLY HOST CAN MANAGE ROLES
         */

        if (
          !canManageRoles(
            currentUser
          )
        ) {

          socket.emit(
            EVENTS.ROLE_ERROR,
            {
              message:
                "Only the host can manage roles.",
            }
          );

          return;
        }


        /*
         * HOST CANNOT BE CREATED
         * THROUGH ROLE UPDATE.
         */

        if (
          data.role === "host"
        ) {

          socket.emit(
            EVENTS.ROLE_ERROR,
            {
              message:
                "Use host transfer to change the host.",
            }
          );

          return;
        }


        const target =
          presence.findUserByUsername(
            room,
            data.username
          );


        if (!target) {

          socket.emit(
            EVENTS.ROLE_ERROR,
            {
              message:
                "User not found.",
            }
          );

          return;
        }


        /*
         * NEVER DEMOTE HOST
         * THROUGH THIS EVENT.
         */

        if (
          target.role ===
          "host"
        ) {

          socket.emit(
            EVENTS.ROLE_ERROR,
            {
              message:
                "The host cannot be demoted this way.",
            }
          );

          return;
        }


        /*
         * NOTHING TO CHANGE
         */

        if (
          target.role ===
          data.role
        ) {
          return;
        }


        target.role =
          data.role;


        const targetSocket =
          io.sockets.sockets.get(
            target.socketId
          );


        if (targetSocket) {
          targetSocket.data.role =
            data.role;
        }


        roomManager.touch(
          data.roomId
        );


        io.to(data.roomId).emit(
          EVENTS.ROLE_UPDATED,
          {
            username:
              target.username,

            role:
              target.role,
          }
        );


        io.to(data.roomId).emit(
          EVENTS.USERS_UPDATED,
          presence.getUsers(
            room
          )
        );

      } catch (error) {

        socket.emit(
          EVENTS.ROLE_ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * HOST TRANSFER
   * ============================
   */

  socket.on(
    EVENTS.HOST_TRANSFER,
    (payload) => {
      try {

        const data =
          hostTransferSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const currentUser =
          room.users.get(
            socket.id
          );


        if (
          !canTransferHost(
            currentUser
          )
        ) {

          socket.emit(
            EVENTS.ROLE_ERROR,
            {
              message:
                "Only the host can transfer ownership.",
            }
          );

          return;
        }


        const target =
          presence.findUserByUsername(
            room,
            data.username
          );


        if (!target) {

          socket.emit(
            EVENTS.ROLE_ERROR,
            {
              message:
                "User not found.",
            }
          );

          return;
        }


        if (
          target.socketId ===
          socket.id
        ) {
          return;
        }


        const currentHost =
          presence.getHost(
            room
          );


        if (!currentHost) {
          return;
        }


        /*
         * CURRENT HOST
         * BECOMES MEMBER.
         */

        currentHost.role =
          "member";


        /*
         * TARGET BECOMES HOST.
         */

        target.role =
          "host";


        socket.data.role =
          "member";


        const targetSocket =
          io.sockets.sockets.get(
            target.socketId
          );


        if (targetSocket) {

          targetSocket.data.role =
            "host";
        }


        /*
         * NEW HOST MUST BE ALLOWED
         * TO REMAIN IN RESTRICTED
         * ROOMS.
         */

        if (
          !room.allowedUsers
        ) {
          room.allowedUsers =
            new Set();
        }


        room.allowedUsers.add(
          target.username
        );


        roomManager.touch(
          data.roomId
        );


        io.to(data.roomId).emit(
          EVENTS.HOST_TRANSFERRED,
          {
            previousHost:
              currentHost.username,

            newHost:
              target.username,
          }
        );


        io.to(data.roomId).emit(
          EVENTS.ROLE_UPDATED,
          {
            username:
              currentHost.username,

            role: "member",
          }
        );


        io.to(data.roomId).emit(
          EVENTS.ROLE_UPDATED,
          {
            username:
              target.username,

            role: "host",
          }
        );


        io.to(data.roomId).emit(
          EVENTS.USERS_UPDATED,
          presence.getUsers(
            room
          )
        );

      } catch (error) {

        socket.emit(
          EVENTS.ROLE_ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * SEND MESSAGE
   * ============================
   */

  socket.on(
    EVENTS.MESSAGE_SEND,
    (payload) => {
      try {

        const data =
          sendMessageSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const message =
          createMessage(
            socket.data.username,
            data.content
          );


        state.addMessage(
          room,
          message,
          ROOM_CONFIG.MAX_MESSAGES
        );


        roomManager.touch(
          data.roomId
        );


        io.to(data.roomId).emit(
          EVENTS.MESSAGE_NEW,
          message
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * TYPING START
   * ============================
   */

  socket.on(
    EVENTS.TYPING_START,
    ({ roomId }) => {

      const room =
        roomManager.get(
          roomId
        );


      if (
        !room ||
        !room.users.has(
          socket.id
        )
      ) {
        return;
      }


      room.typingUsers.add(
        socket.id
      );


      socket
        .to(roomId)
        .emit(
          EVENTS.TYPING_UPDATE,

          Array.from(
            room.typingUsers
          )
            .map(
              (id) =>
                room.users.get(
                  id
                )?.username
            )
            .filter(Boolean)
        );
    }
  );


  /*
   * ============================
   * TYPING STOP
   * ============================
   */

  socket.on(
    EVENTS.TYPING_STOP,
    ({ roomId }) => {

      const room =
        roomManager.get(
          roomId
        );


      if (!room) {
        return;
      }


      room.typingUsers.delete(
        socket.id
      );


      socket
        .to(roomId)
        .emit(
          EVENTS.TYPING_UPDATE,

          Array.from(
            room.typingUsers
          )
            .map(
              (id) =>
                room.users.get(
                  id
                )?.username
            )
            .filter(Boolean)
        );
    }
  );


  /*
   * ============================
   * CREATE TASK
   * ============================
   */

  socket.on(
    EVENTS.TASK_CREATE,
    (payload) => {
      try {

        const data =
          createTaskSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const currentUser =
          room.users.get(
            socket.id
          );


        /*
         * ONLY HOST AND CO-HOSTS
         * CAN CREATE TASKS.
         */

        if (
          !canCreateTask(
            currentUser
          )
        ) {

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "Only the host and co-hosts can create tasks.",
            }
          );

          return;
        }


        /*
         * HOST CANNOT BE ASSIGNED
         * TASKS.
         */

        const validUsernames =
          new Set(
            presence
              .getUsers(room)
              .filter(
                (user) =>
                  user.role !==
                  "host"
              )
              .map(
                (user) =>
                  user.username
              )
          );


        const assignees =
          data.task.assignees.filter(
            (username) =>
              validUsernames.has(
                username
              )
          );


        const task =
          createTask(
            {
              ...data.task,

              assignees,
            },

            socket.data.username
          );


        if (
          !state.addTask(
            room,
            task,
            ROOM_CONFIG.MAX_TASKS
          )
        ) {

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "Task limit reached.",
            }
          );

          return;
        }


        roomManager.touch(
          data.roomId
        );


        addTaskActivity(
          room,
          {
            type: "created",

            taskId:
              task.id,

            taskTitle:
              task.title,
          }
        );


        if (
          assignees.length
        ) {

          addHistory(
            task,
            "assigned",
            {
              assignees,
            }
          );
        }


        io.to(data.roomId).emit(
          EVENTS.TASKS_UPDATED,
          room.tasks
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * GET TASK
   * ============================
   */

  socket.on(
    EVENTS.TASK_GET,
    (payload) => {
      try {

        const data =
          taskRequestSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const task =
          state.findTask(
            room,
            data.taskId
          ) ||
          state.findDeletedTask(
            room,
            data.taskId
          );


        if (!task) {

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "Task not found.",
            }
          );

          return;
        }


        socket.emit(
          EVENTS.TASK_DATA,
          {
            task:
              serializeTask(
                task
              ),
          }
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * TASK HISTORY
   * ============================
   */

  socket.on(
    EVENTS.TASK_HISTORY_GET,
    (payload) => {
      try {

        const data =
          taskRequestSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const task =
          state.findTask(
            room,
            data.taskId
          ) ||
          state.findDeletedTask(
            room,
            data.taskId
          );


        if (!task) {

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "Task not found.",
            }
          );

          return;
        }


        socket.emit(
          EVENTS.TASK_HISTORY,
          {
            taskId:
              task.id,

            taskTitle:
              task.title,

            history:
              task.history || [],
          }
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * UPDATE TASK
   * ============================
   */

  socket.on(
    EVENTS.TASK_UPDATE,
    (payload) => {
      try {

        const data =
          updateTaskSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const task =
          state.findTask(
            room,
            data.taskId
          );


        if (!task) {
          return;
        }


        const currentUser =
          room.users.get(
            socket.id
          );


        const updates =
          data.updates;


        const isMoving =
          typeof updates.column ===
            "string" &&
          updates.column !==
            task.column;


        const hasDetailUpdates =
          Object.keys(
            updates
          ).some(
            (key) =>
              key !==
              "column"
          );


        /*
         * EVERYONE CAN MOVE
         * UNFINISHED TASKS.
         */

        if (
          isMoving &&
          !canMoveTask(
            currentUser,
            task
          )
        ) {

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "You do not have permission to move this task.",
            }
          );

          return;
        }


        /*
         * ONLY HOST AND CO-HOST
         * CAN EDIT DETAILS.
         */

        if (
          hasDetailUpdates &&
          !canEditTask(
            currentUser,
            task
          )
        ) {

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "Only the host and co-hosts can edit task details.",
            }
          );

          return;
        }


        const previousColumn =
          task.column;


        const previousAssignees =
          Array.isArray(
            task.assignees
          )
            ? [
                ...task.assignees,
              ]
            : [];


        /*
         * ============================
         * VALIDATE ASSIGNEES
         * ============================
         *
         * HOST CANNOT BE ASSIGNED.
         */

        if (
          updates.assignees
        ) {

          const validUsernames =
            new Set(
              presence
                .getUsers(room)
                .filter(
                  (user) =>
                    user.role !==
                    "host"
                )
                .map(
                  (user) =>
                    user.username
                )
            );


          updates.assignees =
            updates.assignees.filter(
              (username) =>
                validUsernames.has(
                  username
                )
            );
        }


        /*
         * APPLY UPDATES
         */

        Object.assign(
          task,
          updates
        );


        task.updatedAt =
          Date.now();


        task.updatedBy =
          socket.data.username;


        /*
         * ============================
         * MOVEMENT HISTORY
         * ============================
         */

        if (
          updates.column &&
          updates.column !==
            previousColumn
        ) {

          addHistory(
            task,
            "moved",
            {
              from:
                previousColumn,

              to:
                updates.column,
            }
          );


          addTaskActivity(
            room,
            {
              type: "moved",

              taskId:
                task.id,

              taskTitle:
                task.title,

              from:
                previousColumn,

              to:
                updates.column,
            }
          );
        }


        /*
         * ============================
         * ASSIGNEE HISTORY
         * ============================
         */

        if (
          updates.assignees &&
          JSON.stringify(
            updates.assignees
          ) !==
            JSON.stringify(
              previousAssignees
            )
        ) {

          addHistory(
            task,
            "assigned",
            {
              previous:
                previousAssignees,

              assignees:
                updates.assignees,
            }
          );
        }


        /*
         * ============================
         * OTHER FIELD HISTORY
         * ============================
         */

        const changedFields =
          Object.keys(
            updates
          ).filter(
            (key) =>
              key !==
                "column" &&
              key !==
                "assignees"
          );


        if (
          changedFields.length
        ) {

          addHistory(
            task,
            "updated",
            {
              fields:
                changedFields,
            }
          );
        }


        /*
         * ============================
         * COMPLETION HISTORY
         * ============================
         */

        if (
          updates.column ===
            TASK_COLUMNS.DONE &&
          previousColumn !==
            TASK_COLUMNS.DONE
        ) {

          addHistory(
            task,
            "completed"
          );
        }


        roomManager.touch(
          data.roomId
        );


        io.to(data.roomId).emit(
          EVENTS.TASKS_UPDATED,
          room.tasks
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * DELETE TASK
   * ============================
   */

  socket.on(
    EVENTS.TASK_DELETE,
    ({
      roomId,
      taskId,
    }) => {

      const room =
        roomManager.get(
          roomId
        );


      if (
        !room ||
        !room.users.has(
          socket.id
        )
      ) {
        return;
      }


      const task =
        state.findTask(
          room,
          taskId
        );


      if (!task) {
        return;
      }


      if (
        !canDeleteTask(
          room.users.get(
            socket.id
          ),
          task
        )
      ) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              "Only the host and co-hosts can delete tasks.",
          }
        );

        return;
      }


      addHistory(
        task,
        "deleted"
      );


      const removedTask =
        state.removeTask(
          room,
          taskId
        );


      if (!removedTask) {
        return;
      }


      state.addDeletedTask(
        room,
        removedTask
      );


      roomManager.touch(
        roomId
      );


      addTaskActivity(
        room,
        {
          type: "deleted",

          taskId:
            removedTask.id,

          taskTitle:
            removedTask.title,
        }
      );


      io.to(roomId).emit(
        EVENTS.TASKS_UPDATED,
        room.tasks
      );
    }
  );


  /*
   * ============================
   * FILE CREATE
   * ============================
   */

  socket.on(
    EVENTS.FILE_CREATE,
    (payload) => {
      try {

        const data =
          fileSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const file =
          createFile(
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

          socket.emit(
            EVENTS.ERROR,
            {
              message:
                "File limit reached.",
            }
          );

          return;
        }


        roomManager.touch(
          data.roomId
        );


        io.to(data.roomId).emit(
          EVENTS.FILES_UPDATED,

          Array.from(
            room.files.values()
          )
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * FILE UPDATE
   * ============================
   */

  socket.on(
    EVENTS.FILE_UPDATE,
    (payload) => {
      try {

        const data =
          updateFileSchema.parse(
            payload
          );


        const room =
          roomManager.get(
            data.roomId
          );


        if (
          !room ||
          !room.users.has(
            socket.id
          )
        ) {
          return;
        }


        const file =
          state.getFile(
            room,
            data.fileId
          );


        if (!file) {
          return;
        }


        file.content =
          data.content;


        file.updatedAt =
          Date.now();


        file.updatedBy =
          socket.data.username;


        roomManager.touch(
          data.roomId
        );


        io.to(data.roomId).emit(
          EVENTS.FILES_UPDATED,

          Array.from(
            room.files.values()
          )
        );

      } catch (error) {

        socket.emit(
          EVENTS.ERROR,
          {
            message:
              safeError(error),
          }
        );
      }
    }
  );


  /*
   * ============================
   * FILE RENAME
   * ============================
   */

  socket.on(
    EVENTS.FILE_RENAME,
    ({
      roomId,
      fileId,
      name,
    }) => {

      const room =
        roomManager.get(
          roomId
        );


      if (
        !room ||
        !room.users.has(
          socket.id
        )
      ) {
        return;
      }


      const file =
        state.getFile(
          room,
          fileId
        );


      if (!file) {
        return;
      }


      if (
        typeof name !==
          "string" ||
        !name.trim() ||
        name.length >
          ROOM_CONFIG.MAX_FILE_NAME_LENGTH
      ) {
        return;
      }


      file.name =
        name.trim();


      file.updatedAt =
        Date.now();


      file.updatedBy =
        socket.data.username;


      roomManager.touch(
        roomId
      );


      io.to(roomId).emit(
        EVENTS.FILES_UPDATED,

        Array.from(
          room.files.values()
        )
      );
    }
  );


  /*
   * ============================
   * FILE DELETE
   * ============================
   */

  socket.on(
    EVENTS.FILE_DELETE,
    ({
      roomId,
      fileId,
    }) => {

      const room =
        roomManager.get(
          roomId
        );


      if (
        !room ||
        !room.users.has(
          socket.id
        )
      ) {
        return;
      }


      state.removeFile(
        room,
        fileId
      );


      roomManager.touch(
        roomId
      );


      io.to(roomId).emit(
        EVENTS.FILES_UPDATED,

        Array.from(
          room.files.values()
        )
      );
    }
  );


  /*
   * ============================
   * DISCONNECT
   * ============================
   */

  socket.on(
    "disconnect",
    () => {

      const roomId =
        socket.data.roomId;


      if (!roomId) {
        return;
      }


      const room =
        roomManager.get(
          roomId
        );


      if (!room) {
        return;
      }


      const user =
        presence.removeUser(
          room,
          socket.id
        );


      room.typingUsers.delete(
        socket.id
      );


      roomManager.touch(
        roomId
      );


      if (!user) {
        return;
      }


      /*
       * ============================
       * HOST LEFT
       * ============================
       *
       * Automatically promote the
       * longest-connected user.
       */

      if (
        user.role === "host" &&
        room.users.size > 0
      ) {

        const nextHost =
          presence
            .getUsers(room)
            .sort(
              (a, b) =>
                a.joinedAt -
                b.joinedAt
            )[0];


        if (nextHost) {

          nextHost.role =
            "host";


          const nextSocket =
            io.sockets.sockets.get(
              nextHost.socketId
            );


          if (nextSocket) {

            nextSocket.data.role =
              "host";
          }


          /*
           * New host is always
           * allowed.
           */

          if (
            !room.allowedUsers
          ) {
            room.allowedUsers =
              new Set();
          }


          room.allowedUsers.add(
            nextHost.username
          );


          io.to(roomId).emit(
            EVENTS.HOST_TRANSFERRED,
            {
              previousHost:
                user.username,

              newHost:
                nextHost.username,

              automatic:
                true,
            }
          );


          io.to(roomId).emit(
            EVENTS.ROLE_UPDATED,
            {
              username:
                nextHost.username,

              role:
                "host",
            }
          );
        }
      }


      /*
       * ============================
       * USER LEFT
       * ============================
       */

      socket
        .to(roomId)
        .emit(
          EVENTS.USER_LEFT,
          user
        );


      io.to(roomId).emit(
        EVENTS.USERS_UPDATED,
        presence.getUsers(
          room
        )
      );
    }
  );
}


module.exports = {
  registerEvents,
};