"use client";

import { useEffect, useRef, useState } from "react";

import { Send } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function MessageInput({
  onSend,
  onTypingStart,
  onTypingStop,
}) {
  const [value, setValue] = useState("");

  const typingTimeout = useRef(null);

  function handleChange(event) {
    const next = event.target.value;

    setValue(next);

    if (next.trim()) {
      onTypingStart();

      clearTimeout(typingTimeout.current);

      typingTimeout.current = setTimeout(() => {
        onTypingStop();
      }, 1200);
    } else {
      onTypingStop();
    }
  }

  function send() {
    const message = value.trim();

    if (!message) {
      return;
    }

    onSend(message);

    setValue("");
    onTypingStop();

    clearTimeout(typingTimeout.current);
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  useEffect(() => {
    return () => {
      clearTimeout(typingTimeout.current);
    };
  }, []);

  return (
    <div className="border-t p-4">
      <div className="flex gap-2">
        <Textarea
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Write a message..."
          className="min-h-11 resize-none"
        />

        <Button
          size="icon"
          className="h-11 w-11 shrink-0"
          onClick={send}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Enter to send • Shift + Enter for a new line
      </p>
    </div>
  );
}