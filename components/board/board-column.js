"use client";

import { Badge } from "@/components/ui/badge";

import TaskCard from "./task-card";

export default function BoardColumn({
  title,
  column,
  tasks,
  onMove,
  onDelete,
}) {
  return (
    <div className="flex min-h-0 min-w-[280px] flex-1 flex-col rounded-xl border bg-muted/20">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="font-medium">{title}</h3>

        <Badge variant="secondary">
          {tasks.length}
        </Badge>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onMove={onMove}
            onDelete={onDelete}
          />
        ))}

        {!tasks.length && (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}