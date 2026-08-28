"use client";

import { useState } from "react";

import { FilePlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

import FileItem from "./file-item";

export default function FileExplorer({
  files = [],
  activeFile,
  onSelect,
  onCreate,
  onRename,
  onDelete,
}) {
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  function create() {
    if (!name.trim()) {
      return;
    }

    onCreate(name.trim());

    setName("");
    setCreating(false);
  }

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r bg-muted/10">
      <div className="flex h-11 items-center justify-between px-3">
        <span className="text-xs font-semibold uppercase tracking-wider">
          Explorer
        </span>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCreating(true)}
        >
          <FilePlus className="h-4 w-4" />
        </Button>
      </div>

      <Separator />

      <div className="flex-1 overflow-y-auto p-2">
        {creating && (
          <div className="mb-2 flex gap-1">
            <Input
              autoFocus
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  create();
                }

                if (event.key === "Escape") {
                  setCreating(false);
                }
              }}
              placeholder="filename.js"
              className="h-8"
            />
          </div>
        )}

        {files.map((file) => (
          <FileItem
            key={file.id}
            file={file}
            active={file.id === activeFile}
            onSelect={onSelect}
            onRename={onRename}
            onDelete={onDelete}
          />
        ))}

        {!files.length && !creating && (
          <p className="px-2 py-6 text-center text-xs text-muted-foreground">
            No files yet.
          </p>
        )}
      </div>
    </aside>
  );
}