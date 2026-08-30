
"use client";

import {
  Circle,
  Clock3,
  CheckCircle2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

import TaskCard from "./task-card";

export default function BoardColumn({
  title,
  column,
  tasks = [],
  roomId,
  username,
  role,
  onMove,
  onDelete,
}) {
  const icon =
    column === "todo" ? (
      <Circle className="h-4 w-4" />
    ) : column === "in-progress" ? (
      <Clock3 className="h-4 w-4" />
    ) : (
      <CheckCircle2 className="h-4 w-4" />
    );

  return (
    <div className="flex min-h-[300px] min-w-0 flex-col overflow-hidden rounded-xl border bg-muted/20">
      <div className="flex items-center justify-between border-b p-3">
        <div className="flex items-center gap-2">
          {icon}

          <h3 className="font-medium">
            {title}
          </h3>
        </div>

        <Badge variant="secondary">
          {tasks.length}
        </Badge>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            roomId={roomId}
            username={username}
            role={role}
            onMove={onMove}
            onDelete={onDelete}
          />
        ))}

        {!tasks.length && (
          <div className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}