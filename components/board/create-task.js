"use client";

import { useState } from "react";

import {
  Plus,
  X,
  Check,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function CreateTask({
  users = [],
  onCreate,
  role,
}) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignees, setAssignees] = useState([]);

  const canCreate =
    role === "host" ||
    role === "co-host";

  if (!canCreate) {
    return null;
  }

  function reset() {
    setTitle("");
    setDescription("");
    setAssignees([]);
    setOpen(false);
  }

  function toggleAssignee(username) {
    setAssignees((current) =>
      current.includes(username)
        ? current.filter(
            (item) => item !== username
          )
        : [...current, username]
    );
  }

  function submit(event) {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    onCreate({
      title: title.trim(),
      description: description.trim(),
      column: "todo",
      assignees,
    });

    reset();
  }

  if (!open) {
    return (
      <Button
        onClick={() => setOpen(true)}
        className="gap-2"
      >
        <Plus className="h-4 w-4" />
        New task
      </Button>
    );
  }

  const assignableUsers = users.filter(
    (user) => user.role !== "host"
  );

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-md flex-col gap-3 rounded-xl border bg-background p-4 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">
          Create task
        </p>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={reset}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <Input
        autoFocus
        value={title}
        onChange={(event) =>
          setTitle(event.target.value)
        }
        placeholder="Task title"
        maxLength={100}
      />

      <Textarea
        value={description}
        onChange={(event) =>
          setDescription(event.target.value)
        }
        placeholder="Description (optional)"
        maxLength={500}
        rows={3}
      />

      <div className="space-y-2">
        <p className="text-sm font-medium">
          Assign to
        </p>

        {assignableUsers.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            No other users are currently
            in this room.
          </p>
        ) : (
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-lg border p-1">
            {assignableUsers.map((user) => {
              const selected =
                assignees.includes(
                  user.username
                );

              return (
                <button
                  key={user.socketId}
                  type="button"
                  onClick={() =>
                    toggleAssignee(
                      user.username
                    )
                  }
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span>
                    {user.username}
                  </span>

                  {selected && (
                    <Check className="h-4 w-4" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {assignees.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {assignees.map((username) => (
              <span
                key={username}
                className="rounded-full bg-muted px-2 py-1 text-xs"
              >
                {username}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={!title.trim()}
        >
          Create task
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={reset}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}