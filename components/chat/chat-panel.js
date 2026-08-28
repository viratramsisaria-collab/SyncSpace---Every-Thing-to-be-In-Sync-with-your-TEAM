"use client";

import MessageList from "./message-list";
import MessageInput from "./message-input";
import TypingIndicator from "./typing-indicator";

export default function ChatPanel({
  messages,
  username,
  typingUsers,
  onSend,
  onTypingStart,
  onTypingStop,
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <MessageList
        messages={messages}
        username={username}
      />

      <TypingIndicator
        users={typingUsers}
        username={username}
      />

      <MessageInput
        onSend={onSend}
        onTypingStart={onTypingStart}
        onTypingStop={onTypingStop}
      />
    </div>
  );
}