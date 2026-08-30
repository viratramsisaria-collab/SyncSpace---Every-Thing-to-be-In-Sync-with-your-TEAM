"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import {
  getSocket,
  connectSocket,
} from "@/lib/socket";

import { EVENTS } from "@/lib/constants";

import RoomHeader from "./room-header";
import RoomSidebar from "./room-sidebar";
import ModeSwitcher from "./mode-switcher";

import ChatPanel from "../chat/chat-panel";
import BoardPanel from "../board/board-panel";
import CodePanel from "../code/code-panel";

export default function RoomShell({
  roomId,
  username,
}) {
  const router = useRouter();

  const [socket] = useState(() => getSocket());

  const [connected, setConnected] = useState(false);
  const [mode, setMode] = useState("chat");

  const [users, setUsers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);

  const [tasks, setTasks] = useState([]);
  const [files, setFiles] = useState([]);
  const [activity, setActivity] = useState([]);

  const [activeFile, setActiveFile] = useState(null);

  const [role, setRole] = useState("member");

  /*
   * ============================
   * ROOM ACCESS
   * ============================
   */

  const [accessMode, setAccessMode] = useState("open");
  const [allowedUsers, setAllowedUsers] = useState([]);

  /*
   * ============================
   * JOIN ROOM
   * ============================
   */

  const joinRoom = useCallback(() => {
    socket.emit(EVENTS.ROOM_JOIN, {
      roomId,
      username,
    });
  }, [
    socket,
    roomId,
    username,
  ]);

  /*
   * ============================
   * SOCKET EVENTS
   * ============================
   */

  useEffect(() => {
    function handleConnect() {
      setConnected(true);
      joinRoom();
    }

    function handleDisconnect() {
      setConnected(false);
    }

    function handleJoined(data) {
      const room = data.room;

      setUsers(room.users || []);

      setRole(
        data.user?.role ||
          "member"
      );

      setMessages(
        room.messages || []
      );

      setTasks(
        room.tasks || []
      );

      setFiles(
        room.files || []
      );

      setActivity(
        room.activity || []
      );

      setAccessMode(
        room.accessMode ||
          "open"
      );

      setAllowedUsers(
        Array.isArray(
          room.allowedUsers
        )
          ? room.allowedUsers
          : []
      );

      setActiveFile(
        (current) => {
          if (
            current &&
            room.files?.some(
              (file) =>
                file.id === current
            )
          ) {
            return current;
          }

          return (
            room.files?.[0]?.id ??
            null
          );
        }
      );
    }

    function handleUserJoined(user) {
      setUsers((current) => {
        if (
          current.some(
            (item) =>
              item.socketId ===
              user.socketId
          )
        ) {
          return current;
        }

        return [
          ...current,
          user,
        ];
      });
    }

    function handleUserLeft(user) {
      setUsers((current) =>
        current.filter(
          (item) =>
            item.socketId !==
            user.socketId
        )
      );
    }

    function handleUsersUpdated(
      nextUsers
    ) {
      setUsers(nextUsers);

      const currentUser =
        nextUsers.find(
          (user) =>
            user.username ===
            username
        );

      if (currentUser) {
        setRole(
          currentUser.role ||
            "member"
        );
      }
    }

    function handleMessage(message) {
      setMessages((current) => [
        ...current,
        message,
      ]);
    }

    function handleTyping(nextUsers) {
      setTypingUsers(nextUsers);
    }

    function handleTasksUpdated(nextTasks) {
      setTasks(nextTasks);
    }

    function handleTaskActivity(item) {
      setActivity((current) =>
        [
          ...current,
          item,
        ].slice(-100)
      );
    }

    function handleFilesUpdated(nextFiles) {
      setFiles(nextFiles);

      setActiveFile((current) => {
        if (
          current &&
          nextFiles.some(
            (file) =>
              file.id === current
          )
        ) {
          return current;
        }

        return (
          nextFiles[0]?.id ??
          null
        );
      });
    }

    function handleRoleUpdated(data) {
      if (
        data.username ===
        username
      ) {
        setRole(data.role);
      }
    }

    function handleRoleError(error) {
      alert(error.message);
    }

    function handleHostTransferred(data) {
      if (
        data?.newHost ===
        username
      ) {
        setRole("host");
      }

      if (
        data?.previousHost ===
        username
      ) {
        setRole("member");
      }
    }

    /*
     * ROOM ACCESS UPDATED
     */

    function handleRoomAccessUpdated(data) {
      setAccessMode(
        data.accessMode ||
          "open"
      );

      setAllowedUsers(
        Array.isArray(
          data.allowedUsers
        )
          ? data.allowedUsers
          : []
      );
    }

    function handleRoomError(error) {
      alert(error.message);
      router.push("/");
    }

    socket.on(
      "connect",
      handleConnect
    );

    socket.on(
      "disconnect",
      handleDisconnect
    );

    socket.on(
      EVENTS.ROOM_JOINED,
      handleJoined
    );

    socket.on(
      EVENTS.USER_JOINED,
      handleUserJoined
    );

    socket.on(
      EVENTS.USER_LEFT,
      handleUserLeft
    );

    socket.on(
      EVENTS.USERS_UPDATED,
      handleUsersUpdated
    );

    socket.on(
      EVENTS.MESSAGE_NEW,
      handleMessage
    );

    socket.on(
      EVENTS.TYPING_UPDATE,
      handleTyping
    );

    socket.on(
      EVENTS.TASKS_UPDATED,
      handleTasksUpdated
    );

    socket.on(
      EVENTS.TASK_ACTIVITY,
      handleTaskActivity
    );

    socket.on(
      EVENTS.FILES_UPDATED,
      handleFilesUpdated
    );

    socket.on(
      EVENTS.ROLE_UPDATED,
      handleRoleUpdated
    );

    socket.on(
      EVENTS.ROLE_ERROR,
      handleRoleError
    );

    socket.on(
      EVENTS.HOST_TRANSFERRED,
      handleHostTransferred
    );

    socket.on(
      EVENTS.ROOM_ACCESS_UPDATED,
      handleRoomAccessUpdated
    );

    socket.on(
      EVENTS.ROOM_ERROR,
      handleRoomError
    );

    connectSocket();

    return () => {
      socket.off(
        "connect",
        handleConnect
      );

      socket.off(
        "disconnect",
        handleDisconnect
      );

      socket.off(
        EVENTS.ROOM_JOINED,
        handleJoined
      );

      socket.off(
        EVENTS.USER_JOINED,
        handleUserJoined
      );

      socket.off(
        EVENTS.USER_LEFT,
        handleUserLeft
      );

      socket.off(
        EVENTS.USERS_UPDATED,
        handleUsersUpdated
      );

      socket.off(
        EVENTS.MESSAGE_NEW,
        handleMessage
      );

      socket.off(
        EVENTS.TYPING_UPDATE,
        handleTyping
      );

      socket.off(
        EVENTS.TASKS_UPDATED,
        handleTasksUpdated
      );

      socket.off(
        EVENTS.TASK_ACTIVITY,
        handleTaskActivity
      );

      socket.off(
        EVENTS.FILES_UPDATED,
        handleFilesUpdated
      );

      socket.off(
        EVENTS.ROLE_UPDATED,
        handleRoleUpdated
      );

      socket.off(
        EVENTS.ROLE_ERROR,
        handleRoleError
      );

      socket.off(
        EVENTS.HOST_TRANSFERRED,
        handleHostTransferred
      );

      socket.off(
        EVENTS.ROOM_ACCESS_UPDATED,
        handleRoomAccessUpdated
      );

      socket.off(
        EVENTS.ROOM_ERROR,
        handleRoomError
      );
    };
  }, [
    socket,
    joinRoom,
    router,
    username,
  ]);

  /*
   * ============================
   * CHAT
   * ============================
   */

  function sendMessage(content) {
    socket.emit(
      EVENTS.MESSAGE_SEND,
      {
        roomId,
        content,
      }
    );
  }

  function typingStart() {
    socket.emit(
      EVENTS.TYPING_START,
      {
        roomId,
      }
    );
  }

  function typingStop() {
    socket.emit(
      EVENTS.TYPING_STOP,
      {
        roomId,
      }
    );
  }

  /*
   * ============================
   * BOARD
   * ============================
   */

  function createTask(task) {
    socket.emit(
      EVENTS.TASK_CREATE,
      {
        roomId,
        task,
      }
    );
  }

  function moveTask(
    taskId,
    column
  ) {
    socket.emit(
      EVENTS.TASK_UPDATE,
      {
        roomId,
        taskId,
        updates: {
          column,
        },
      }
    );
  }

  function deleteTask(taskId) {
    socket.emit(
      EVENTS.TASK_DELETE,
      {
        roomId,
        taskId,
      }
    );
  }

  /*
   * ============================
   * FILES
   * ============================
   */

  function createFile(name) {
    const extension =
      name
        .split(".")
        .pop()
        ?.toLowerCase();

    const languageMap = {
      js: "javascript",
      jsx: "javascript",
      ts: "typescript",
      tsx: "typescript",
      html: "html",
      css: "css",
      json: "json",
      md: "markdown",
      py: "python",
    };

    socket.emit(
      EVENTS.FILE_CREATE,
      {
        roomId,
        name,
        language:
          languageMap[
            extension
          ] ||
          "plaintext",
        content: "",
      }
    );
  }

  function updateFile(
    fileId,
    content
  ) {
    if (!fileId) {
      return;
    }

    socket.emit(
      EVENTS.FILE_UPDATE,
      {
        roomId,
        fileId,
        content,
      }
    );
  }

  function renameFile(file) {
    const name =
      window.prompt(
        "New filename",
        file.name
      );

    if (
      !name ||
      name === file.name
    ) {
      return;
    }

    socket.emit(
      EVENTS.FILE_RENAME,
      {
        roomId,
        fileId: file.id,
        name,
      }
    );
  }

  function deleteFile(fileId) {
    socket.emit(
      EVENTS.FILE_DELETE,
      {
        roomId,
        fileId,
      }
    );
  }

  /*
   * ============================
   * ROLE MANAGEMENT
   * ============================
   */

  function changeRole(
    targetUsername,
    nextRole
  ) {
    socket.emit(
      EVENTS.ROLE_UPDATE,
      {
        roomId,
        username:
          targetUsername,
        role: nextRole,
      }
    );
  }

  function transferHost(
    targetUsername
  ) {
    const confirmed =
      window.confirm(
        `Transfer host ownership to ${targetUsername}?`
      );

    if (!confirmed) {
      return;
    }

    socket.emit(
      EVENTS.HOST_TRANSFER,
      {
        roomId,
        username:
          targetUsername,
      }
    );
  }

  /*
   * ============================
   * ROOM ACCESS MANAGEMENT
   * ============================
   */

  function updateRoomAccess(
    nextAccessMode,
    nextAllowedUsers
  ) {
    if (role !== "host") {
      return;
    }

    socket.emit(
      EVENTS.ROOM_ACCESS_UPDATE,
      {
        roomId,
        accessMode:
          nextAccessMode,
        allowedUsers:
          nextAllowedUsers,
      }
    );
  }

  /*
   * ============================
   * ROOM
   * ============================
   */

  async function copyRoomId() {
    await navigator.clipboard.writeText(
      roomId
    );
  }

  function leaveRoom() {
    socket.disconnect();
    router.push("/");
  }

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden">
      <div className="sticky top-0 z-50 shrink-0 bg-background">
        <RoomHeader
          roomId={roomId}
          connected={connected}
          users={users}
          onCopy={copyRoomId}
          onLeave={leaveRoom}
        />

        <div className="border-b bg-background px-4 py-2">
          <ModeSwitcher
            mode={mode}
            onChange={setMode}
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <RoomSidebar
          users={users}
          username={username}
          role={role}
          onChangeRole={changeRole}
          onTransferHost={transferHost}
          accessMode={accessMode}
          allowedUsers={allowedUsers}
          onUpdateAccess={
            updateRoomAccess
          }
        />

        <motion.main
          key={mode}
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          className="min-h-0 min-w-0 flex-1 overflow-hidden"
        >
          {mode === "chat" && (
            <ChatPanel
              messages={messages}
              username={username}
              typingUsers={
                typingUsers
              }
              onSend={sendMessage}
              onTypingStart={
                typingStart
              }
              onTypingStop={
                typingStop
              }
            />
          )}

          {mode === "board" && (
            <BoardPanel
              tasks={tasks}
              activity={activity}
              users={users}
              roomId={roomId}
              username={username}
              role={role}
              onCreate={createTask}
              onMove={moveTask}
              onDelete={deleteTask}
            />
          )}

          {mode === "code" && (
            <CodePanel
              files={files}
              activeFile={
                activeFile
              }
              onSelectFile={
                setActiveFile
              }
              onCreateFile={
                createFile
              }
              onRenameFile={
                renameFile
              }
              onDeleteFile={
                deleteFile
              }
              onUpdateFile={
                updateFile
              }
            />
          )}
        </motion.main>
      </div>
    </div>
  );
}
