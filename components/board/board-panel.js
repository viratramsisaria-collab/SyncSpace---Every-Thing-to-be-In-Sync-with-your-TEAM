"use client";

import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";

import BoardColumn from "./board-column";
import CreateTask from "./create-task";

export default function BoardPanel({
  tasks = [],
  activity = [],
  users = [],
  roomId,
  username,
  role,
  onCreate,
  onMove,
  onDelete,
}) {
  const columns = [
    {
      id: "todo",
      title: "To Do",
    },
    {
      id: "in-progress",
      title: "In Progress",
    },
    {
      id: "done",
      title: "Done",
    },
  ];

  const canCreate =
    role === "host" ||
    role === "co-host";

  function getActivityIcon(type) {
    if (type === "created") {
      return <Plus className="h-4 w-4" />;
    }

    if (type === "moved") {
      return <ArrowRight className="h-4 w-4" />;
    }

    if (type === "deleted") {
      return <Trash2 className="h-4 w-4" />;
    }

    return <Activity className="h-4 w-4" />;
  }

  function getActivityText(item) {
    if (item.type === "created") {
      return "created a task";
    }

    if (item.type === "moved") {
      return "moved a task";
    }

    if (item.type === "deleted") {
      return "deleted a task";
    }

    return "updated the board";
  }

  function formatTime(timestamp) {
    if (!timestamp) {
      return "";
    }

    return new Date(timestamp).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">
            Task Board
          </h2>

          <p className="text-sm text-muted-foreground">
            Collaborate on tasks in real time.
          </p>
        </div>

        {canCreate && (
          <CreateTask
            users={users}
            onCreate={onCreate}
            role={role}
          />
        )}

        {!canCreate && (
          <div className="rounded-lg border bg-muted/30 px-3 py-2 text-xs text-muted-foreground">
            You can move tasks, but only hosts and co-hosts can create them.
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 overflow-auto lg:grid-cols-3">
          {columns.map((column) => (
            <BoardColumn
              key={column.id}
              title={column.title}
              column={column.id}
              tasks={tasks.filter(
                (task) => task.column === column.id
              )}
              roomId={roomId}
              username={username}
              role={role}
              onMove={onMove}
              onDelete={onDelete}
            />
          ))}
        </div>

        <aside className="hidden w-80 shrink-0 flex-col overflow-hidden rounded-xl border bg-background xl:flex">
          <div className="flex items-center gap-3 border-b px-4 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-muted">
              <Activity className="h-4 w-4" />
            </div>

            <div>
              <h3 className="text-sm font-semibold">
                Activity
              </h3>

              <p className="text-xs text-muted-foreground">
                Live board changes
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {activity.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                <CheckCircle2 className="mb-3 h-8 w-8 text-muted-foreground" />

                <p className="text-sm font-medium">
                  No activity yet
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Create or move a task to see activity here.
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {[...activity]
                  .reverse()
                  .map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-3 p-4"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                        {getActivityIcon(item.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm leading-5">
                          <span className="font-semibold">
                            {item.username}
                          </span>{" "}
                          {getActivityText(item)}
                        </p>

                        {item.taskTitle && (
                          <p className="mt-1 truncate text-sm text-muted-foreground">
                            {item.taskTitle}
                          </p>
                        )}

                        {item.type === "moved" && (
                          <p className="mt-1 text-xs text-muted-foreground">
                            {item.from}
                            <ArrowRight className="mx-1 inline h-3 w-3" />
                            {item.to}
                          </p>
                        )}

                        <p className="mt-2 text-[11px] text-muted-foreground">
                          {formatTime(item.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}