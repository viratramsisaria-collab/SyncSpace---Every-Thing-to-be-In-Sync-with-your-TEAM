"use client";

import { useMemo } from "react";

import FileExplorer from "./file-explorer";
import CodeEditor from "./editor";

export default function CodePanel({
  files = [],
  activeFile,
  onSelectFile,
  onCreateFile,
  onRenameFile,
  onDeleteFile,
  onUpdateFile,
}) {
  const selectedFile = useMemo(
    () =>
      files.find(
        (file) => file.id === activeFile
      ),
    [files, activeFile]
  );

  return (
    <div className="flex h-full min-h-0">
      <FileExplorer
        files={files}
        activeFile={activeFile}
        onSelect={onSelectFile}
        onCreate={onCreateFile}
        onRename={onRenameFile}
        onDelete={onDeleteFile}
      />

      <main className="min-w-0 flex-1">
        <CodeEditor
          file={selectedFile}
          onChange={(content) =>
            onUpdateFile(
              selectedFile?.id,
              content
            )
          }
        />
      </main>
    </div>
  );
}