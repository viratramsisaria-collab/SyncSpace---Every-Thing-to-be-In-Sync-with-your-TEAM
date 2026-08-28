"use client";

import { useEffect, useRef } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export default function MessageList({
  messages = [],
  username,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      {messages.length === 0 && (
        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
          No messages yet. Start the conversation.
        </div>
      )}

      {messages.map((message) => {
        const own = message.username === username;

        return (
          <div
            key={message.id}
            className={`flex gap-3 ${
              own ? "flex-row-reverse" : ""
            }`}
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarFallback>
                {message.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div
              className={`max-w-[75%] ${
                own ? "items-end" : "items-start"
              } flex flex-col`}
            >
              <span className="mb-1 text-xs text-muted-foreground">
                {message.username}
              </span>

              <div
                className={`rounded-xl px-3 py-2 text-sm ${
                  own
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                {message.content}
              </div>
            </div>
          </div>
        );
      })}

      <div ref={bottomRef} />
    </div>
  );
}