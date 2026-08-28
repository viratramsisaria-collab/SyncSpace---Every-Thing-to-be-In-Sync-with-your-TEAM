"use client";

export default function TypingIndicator({
  users = [],
  username,
}) {
  const typing = users.filter(
    (user) => user !== username
  );

  if (!typing.length) {
    return null;
  }

  let text;

  if (typing.length === 1) {
    text = `${typing[0]} is typing...`;
  } else if (typing.length === 2) {
    text = `${typing[0]} and ${typing[1]} are typing...`;
  } else {
    text = `${typing.length} people are typing...`;
  }

  return (
    <div className="px-4 pb-2 text-xs text-muted-foreground">
      {text}
    </div>
  );
}