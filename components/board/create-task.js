"use client";

import { useState } from "react";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function CreateTask({ onCreate }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  function submit() {
    if (!title.trim()) {
      return;
    }

    onCreate({
      title: title.trim(),
      description: description.trim(),
      column: "todo",
    });

    setTitle("");
    setDescription("");
    setOpen(false);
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

  return (
    <div className="flex w-full max-w-md flex-col gap-2 rounded-lg border p-3">
      <Input
        autoFocus
        value={title}
        onChange={(event) =>
          setTitle(event.target.value)
        }
        placeholder="Task title"
      />

      <Textarea
        value={description}
        onChange={(event) =>
          setDescription(event.target.value)
        }
        placeholder="Description (optional)"
      />

      <div className="flex gap-2">
        <Button onClick={submit}>
          Create
        </Button>

        <Button
          variant="outline"
          onClick={() => setOpen(false)}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}