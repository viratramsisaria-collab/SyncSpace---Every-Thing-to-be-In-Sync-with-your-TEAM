"use client";

import { GripVertical, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function TaskCard({
  task,
  onMove,
  onDelete,
}) {
  return (
    <Card>
      <CardContent className="p-3">
        <div className="flex items-start gap-2">
          <GripVertical className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />

          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {task.title}
            </p>

            {task.description && (
              <p className="mt-1 text-sm text-muted-foreground">
                {task.description}
              </p>
            )}

            <div className="mt-3 flex gap-1">
              {task.column !== "todo" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onMove(
                      task.id,
                      task.column === "done"
                        ? "in-progress"
                        : "todo"
                    )
                  }
                >
                  ←
                </Button>
              )}

              {task.column !== "done" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onMove(
                      task.id,
                      task.column === "todo"
                        ? "in-progress"
                        : "done"
                    )
                  }
                >
                  →
                </Button>
              )}

              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(task.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}