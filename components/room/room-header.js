"use client";

import {
  Copy,
  Wifi,
  WifiOff,
  LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function RoomHeader({
  roomId,
  connected,
  users = [],
  onCopy,
  onLeave,
}) {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b px-4">
      {/* Room Identity */}
      <div className="flex items-center gap-3">
        <div>
          <h1 className="font-semibold">
            SyncSpace
          </h1>

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>
              Room: {roomId}
            </span>

            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={onCopy}
              title="Copy room ID"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Room Status */}
      <div className="flex items-center gap-3">
        <Badge
          variant={
            connected
              ? "default"
              : "destructive"
          }
          className="gap-1.5"
        >
          {connected ? (
            <Wifi className="h-3 w-3" />
          ) : (
            <WifiOff className="h-3 w-3" />
          )}

          {connected
            ? "Connected"
            : "Disconnected"}
        </Badge>

        <Badge variant="outline">
          {users.length} online
        </Badge>

        <Button
          variant="destructive"
          size="sm"
          onClick={onLeave}
        >
          <LogOut className="mr-2 h-4 w-4" />
          Leave
        </Button>
      </div>
    </header>
  );
}