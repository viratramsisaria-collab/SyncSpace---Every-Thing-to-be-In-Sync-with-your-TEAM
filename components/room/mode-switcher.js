"use client";

import { MessageSquare, Kanban, Code2 } from "lucide-react";

import { Button } from "@/components/ui/button";

const modes = [
  {
    id: "chat",
    label: "Chat",
    icon: MessageSquare,
  },
  {
    id: "board",
    label: "Board",
    icon: Kanban,
  },
  {
    id: "code",
    label: "Code",
    icon: Code2,
  },
];

export default function ModeSwitcher({ mode, onChange }) {
  return (
    <div className="flex gap-1 rounded-lg border bg-muted/40 p-1">
      {modes.map((item) => {
        const Icon = item.icon;

        return (
          <Button
            key={item.id}
            variant={mode === item.id ? "default" : "ghost"}
            size="sm"
            onClick={() => onChange(item.id)}
            className="gap-2"
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Button>
        );
      })}
    </div>
  );
}