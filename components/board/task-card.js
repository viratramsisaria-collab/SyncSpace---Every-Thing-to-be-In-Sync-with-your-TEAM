"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock3,
  History,
  Lock,
  Trash2,
  Users,
} from "lucide-react";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";

export default function TaskCard({
  task,
  roomId,
  username,
  role,
  onMove,
  onDelete,
}) {
  const router = useRouter();

  const isDone = task.column === "done";
  const isInProgress = task.column === "in-progress";

  const canManage =
    role === "host" ||
    role === "co-host";

  const canMove = !isDone;

  function openHistory(event) {
    event.stopPropagation();

    router.push(
      `/room/${encodeURIComponent(
        roomId
      )}/task/${encodeURIComponent(
        task.id
      )}/history?username=${encodeURIComponent(
        username
      )}`
    );
  }

  return (
    <Card
      className={
        isDone
          ? "border-zinc-800 bg-zinc-950 text-white shadow-md"
          : "bg-card text-card-foreground"
      }
    >
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          {isDone ? (
            <Check className="mt-1 h-4 w-4 shrink-0" />
          ) : (
            <Clock3 className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
          )}

          <div className="min-w-0 flex-1">
            <p
              className={
                isDone
                  ? "font-medium line-through decoration-white/40"
                  : "font-medium"
              }
            >
              {task.title}
            </p>

            {task.description && (
              <p
                className={
                  isDone
                    ? "mt-1 text-sm text-zinc-400"
                    : "mt-1 text-sm text-muted-foreground"
                }
              >
                {task.description}
              </p>
            )}

            {task.assignees?.length > 0 && (
              <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="h-3 w-3" />

                <span>
                  {task.assignees.join(", ")}
                </span>
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-1">
              {canMove &&
                task.column !== "todo" && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      onMove(
                        task.id,
                        "todo"
                      )
                    }
                    title="Move back"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </Button>
                )}

              {canMove &&
                task.column !== "done" && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() =>
                      onMove(
                        task.id,
                        isInProgress
                          ? "done"
                          : "in-progress"
                      )
                    }
                    title={
                      isInProgress
                        ? "Complete task"
                        : "Move forward"
                    }
                  >
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}

              {canManage && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    onDelete(task.id)
                  }
                  title="Delete task"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={openHistory}
                className={
                  isDone
                    ? "ml-auto gap-1 text-blue-400 hover:text-blue-300"
                    : "ml-auto gap-1 text-blue-600 hover:text-blue-700"
                }
              >
                <History className="h-3.5 w-3.5" />
                History
              </Button>

              {isDone && (
                <Lock className="h-3.5 w-3.5 text-zinc-500" />
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}