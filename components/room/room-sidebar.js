"use client";

import { Separator } from "@/components/ui/separator";

import OnlineUsers from "./online-users";

export default function RoomSidebar({ users }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-muted/20 p-4 md:block">
      <OnlineUsers users={users} />

      <Separator className="my-5" />

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Room
        </p>

        <p className="text-sm text-muted-foreground">
          Everyone in this room shares the same live workspace.
        </p>
      </div>
    </aside>
  );
}