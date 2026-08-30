"use client";

import {
  useEffect,
  useState,
} from "react";

import { useParams } from "next/navigation";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  History,
  Pencil,
  Plus,
  Trash2,
  Users,
} from "lucide-react";

import {
  getSocket,
  connectSocket,
} from "@/lib/socket";

import { EVENTS } from "@/lib/constants";

export default function TaskHistoryPage() {
  const params = useParams();

  const roomId =
    typeof params.roomId ===
    "string"
      ? decodeURIComponent(
          params.roomId
        )
      : "";

  const taskId =
    typeof params.taskId ===
    "string"
      ? decodeURIComponent(
          params.taskId
        )
      : "";

  const [
    username,
    setUsername,
  ] = useState("");

  const [
    taskTitle,
    setTaskTitle,
  ] = useState("");

  const [
    history,
    setHistory,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  useEffect(() => {
    const params =
      new URLSearchParams(
        window.location.search
      );

    setUsername(
      params.get(
        "username"
      ) || ""
    );
  }, []);

  useEffect(() => {
    if (
      !roomId ||
      !taskId ||
      !username
    ) {
      return;
    }

    const socket =
      getSocket();

    function requestHistory() {
      socket.emit(
        EVENTS.TASK_HISTORY_GET,
        {
          roomId,
          taskId,
        }
      );
    }

    function handleHistory(
      data
    ) {
      setTaskTitle(
        data.taskTitle ||
          "Task"
      );

      setHistory(
        data.history || []
      );

      setLoading(false);
    }

    socket.on(
      EVENTS.TASK_HISTORY,
      handleHistory
    );

    connectSocket();

    if (socket.connected) {
      requestHistory();
    } else {
      socket.once(
        "connect",
        requestHistory
      );
    }

    return () => {
      socket.off(
        EVENTS.TASK_HISTORY,
        handleHistory
      );

      socket.off(
        "connect",
        requestHistory
      );
    };
  }, [
    roomId,
    taskId,
    username,
  ]);

  function getIcon(type) {
    if (
      type === "created"
    ) {
      return (
        <Plus className="h-4 w-4" />
      );
    }

    if (
      type === "moved"
    ) {
      return (
        <ArrowRight className="h-4 w-4" />
      );
    }

    if (
      type === "updated"
    ) {
      return (
        <Pencil className="h-4 w-4" />
      );
    }

    if (
      type === "assigned"
    ) {
      return (
        <Users className="h-4 w-4" />
      );
    }

    if (
      type === "completed"
    ) {
      return (
        <CheckCircle2 className="h-4 w-4" />
      );
    }

    if (
      type === "deleted"
    ) {
      return (
        <Trash2 className="h-4 w-4" />
      );
    }

    return (
      <History className="h-4 w-4" />
    );
  }

  function getText(item) {
    if (
      item.type ===
      "created"
    ) {
      return "created this task";
    }

    if (
      item.type ===
      "moved"
    ) {
      return (
        <>
          moved the task from{" "}
          <span className="font-medium">
            {item.details?.from}
          </span>{" "}
          to{" "}
          <span className="font-medium">
            {item.details?.to}
          </span>
        </>
      );
    }

    if (
      item.type ===
      "assigned"
    ) {
      return "changed the task assignments";
    }

    if (
      item.type ===
      "updated"
    ) {
      const fields =
        item.details?.fields ||
        [];

      return `updated ${fields.join(
        ", "
      )}`;
    }

    if (
      item.type ===
      "completed"
    ) {
      return "completed this task";
    }

    if (
      item.type ===
      "deleted"
    ) {
      return "deleted this task";
    }

    return "changed this task";
  }

  function formatDate(
    timestamp
  ) {
    if (!timestamp) {
      return "";
    }

    return new Date(
      timestamp
    ).toLocaleString(
      [],
      {
        dateStyle:
          "medium",
        timeStyle:
          "short",
      }
    );
  }

  function goBack() {
    window.location.href =
      `/room/${encodeURIComponent(
        roomId
      )}?username=${encodeURIComponent(
        username
      )}`;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl p-6">
        <button
          onClick={goBack}
          className="mb-6 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to board
        </button>

        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-sm text-blue-600">
            <History className="h-4 w-4" />
            Task history
          </div>

          <h1 className="text-2xl font-bold">
            {taskTitle}
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Complete history of this task.
          </p>
        </div>

        {loading ? (
          <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
            Loading history...
          </div>
        ) : history.length ===
          0 ? (
          <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
            No history available.
          </div>
        ) : (
          <div className="relative">
            <div className="absolute bottom-0 left-5 top-0 w-px bg-border" />

            <div className="space-y-6">
              {[
                ...history,
              ]
                .reverse()
                .map(
                  (item) => (
                    <div
                      key={
                        item.id
                      }
                      className="relative flex gap-4"
                    >
                      <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border bg-background">
                        {getIcon(
                          item.type
                        )}
                      </div>

                      <div className="min-w-0 flex-1 rounded-xl border bg-card p-4">
                        <div className="flex flex-wrap items-center gap-1 text-sm">
                          <span className="font-semibold">
                            {
                              item.username
                            }
                          </span>

                          <span className="text-muted-foreground">
                            {getText(
                              item
                            )}
                          </span>
                        </div>

                        {item.type ===
                          "assigned" &&
                          item.details
                            ?.assignees && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {item.details.assignees.map(
                                (
                                  person
                                ) => (
                                  <span
                                    key={
                                      person
                                    }
                                    className="rounded-full bg-muted px-2 py-1 text-xs"
                                  >
                                    {
                                      person
                                    }
                                  </span>
                                )
                              )}
                            </div>
                          )}

                        <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock3 className="h-3 w-3" />
                          {formatDate(
                            item.createdAt
                          )}
                        </p>
                      </div>
                    </div>
                  )
                )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}