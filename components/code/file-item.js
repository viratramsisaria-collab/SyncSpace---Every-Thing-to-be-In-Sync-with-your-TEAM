"use client";

import {
  FileCode2,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export default function FileItem({
  file,
  active,
  onSelect,
  onRename,
  onDelete,
}) {
  return (
    <div
      className={`group flex items-center rounded-md ${
        active ? "bg-accent" : "hover:bg-accent/50"
      }`}
    >
      <button
        className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left text-sm"
        onClick={() => onSelect(file.id)}
      >
        <FileCode2 className="h-4 w-4 shrink-0" />

        <span className="truncate">
          {file.name}
        </span>
      </button>

      <div className="hidden gap-0.5 pr-1 group-hover:flex">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onRename(file)}
        >
          <Pencil className="h-3 w-3" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => onDelete(file.id)}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  );
}