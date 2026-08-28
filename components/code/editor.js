"use client";

import { useEffect, useRef } from "react";

import Editor from "@monaco-editor/react";

export default function CodeEditor({
  file,
  onChange,
}) {
  const changeTimeout = useRef(null);

  if (!file) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Select a file to start coding.
      </div>
    );
  }

  function handleChange(value) {
    clearTimeout(changeTimeout.current);

    changeTimeout.current = setTimeout(() => {
      onChange(value ?? "");
    }, 150);
  }

  return (
    <Editor
      height="100%"
      theme="vs-dark"
      language={file.language || "plaintext"}
      value={file.content || ""}
      onChange={handleChange}
      options={{
        minimap: {
          enabled: false,
        },
        fontSize: 14,
        automaticLayout: true,
        tabSize: 2,
        padding: {
          top: 12,
        },
      }}
    />
  );
}