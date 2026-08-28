"use client";

import BoardColumn from "./board-column";
import CreateTask from "./create-task";

export default function BoardPanel({
  tasks = [],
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

  return (
    <div className="flex h-full min-h-0 flex-col gap-4 p-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Task Board
          </h2>

          <p className="text-sm text-muted-foreground">
            Collaborate on tasks in real time.
          </p>
        </div>

        <CreateTask onCreate={onCreate} />
      </div>

      <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto">
        {columns.map((column) => (
          <BoardColumn
            key={column.id}
            title={column.title}
            column={column.id}
            tasks={tasks.filter(
              (task) => task.column === column.id
            )}
            onMove={onMove}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}