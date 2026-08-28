"use client";

import { Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export default function OnlineUsers({ users = [] }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-muted-foreground" />

          <span className="text-sm font-medium">
            Online Users
          </span>
        </div>

        <Badge variant="secondary">
          {users.length}
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {users.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-center text-sm text-muted-foreground">
              No users online.
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {users.map((user) => (
              <div
                key={user.socketId}
                className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted"
              >
                <div className="relative shrink-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {user.username
                      ?.charAt(0)
                      ?.toUpperCase() || "?"}
                  </div>

                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {user.username || "Anonymous"}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    Online
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}