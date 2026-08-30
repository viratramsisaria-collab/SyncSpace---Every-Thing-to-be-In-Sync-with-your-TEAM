"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";

import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import OnlineUsers from "./online-users";

export default function RoomSidebar({
  users,
  username,
  role,
  onChangeRole,
  onTransferHost,
  accessMode,
  allowedUsers,
  onUpdateAccess,
}) {
  const [mode, setMode] =
    useState(accessMode || "open");

  const [draftUsers, setDraftUsers] =
    useState(
      Array.isArray(allowedUsers)
        ? allowedUsers
        : []
    );

  const [newUsername, setNewUsername] =
    useState("");

  useEffect(() => {
    setMode(
      accessMode || "open"
    );
  }, [accessMode]);

  useEffect(() => {
    setDraftUsers(
      Array.isArray(allowedUsers)
        ? allowedUsers
        : []
    );
  }, [allowedUsers]);

  function changeMode(nextMode) {
    setMode(nextMode);

    onUpdateAccess(
      nextMode,
      draftUsers
    );
  }

  function addUser(event) {
    event.preventDefault();

    const clean =
      newUsername.trim();

    if (!clean) {
      return;
    }

    const exists =
      draftUsers.some(
        (user) =>
          user.toLowerCase() ===
          clean.toLowerCase()
      );

    if (exists) {
      setNewUsername("");
      return;
    }

    const nextUsers = [
      ...draftUsers,
      clean,
    ];

    setDraftUsers(nextUsers);
    setNewUsername("");

    onUpdateAccess(
      mode,
      nextUsers
    );
  }

  function removeUser(
    targetUsername
  ) {
    const nextUsers =
      draftUsers.filter(
        (user) =>
          user.toLowerCase() !==
          targetUsername.toLowerCase()
      );

    setDraftUsers(nextUsers);

    onUpdateAccess(
      mode,
      nextUsers
    );
  }

  return (
    <aside className="hidden w-64 shrink-0 overflow-y-auto border-r bg-muted/20 md:block">
      <OnlineUsers
        users={users}
        username={username}
        role={role}
        onChangeRole={
          onChangeRole
        }
        onTransferHost={
          onTransferHost
        }
      />

      <Separator className="my-5" />

      <div className="space-y-2 px-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          Room
        </p>

        <p className="text-sm text-muted-foreground">
          Everyone in this room shares the same live workspace.
        </p>
      </div>

      {role === "host" && (
        <>
          <Separator className="my-5" />

          <div className="space-y-4 px-4 pb-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />

              <div>
                <p className="text-sm font-medium">
                  Room Access
                </p>

                <p className="text-xs text-muted-foreground">
                  Control who can join.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                size="sm"
                variant={
                  mode === "open"
                    ? "default"
                    : "outline"
                }
                onClick={() =>
                  changeMode("open")
                }
              >
                Open
              </Button>

              <Button
                type="button"
                size="sm"
                variant={
                  mode === "restricted"
                    ? "default"
                    : "outline"
                }
                onClick={() =>
                  changeMode(
                    "restricted"
                  )
                }
              >
                Restricted
              </Button>
            </div>

            {mode ===
              "restricted" && (
              <div className="space-y-3">
                <form
                  onSubmit={addUser}
                  className="flex gap-2"
                >
                  <Input
                    value={
                      newUsername
                    }
                    onChange={(event) =>
                      setNewUsername(
                        event.target
                          .value
                      )
                    }
                    placeholder="Harry"
                    maxLength={24}
                  />

                  <Button
                    type="submit"
                    size="icon"
                    variant="outline"
                    aria-label="Allow user"
                  >
                    <UserPlus className="h-4 w-4" />
                  </Button>
                </form>

                <div className="space-y-2">
                  {draftUsers.length ===
                  0 ? (
                    <p className="text-xs text-muted-foreground">
                      No users are allowed yet.
                    </p>
                  ) : (
                    draftUsers.map(
                      (allowedUser) => (
                        <div
                          key={
                            allowedUser
                          }
                          className="flex items-center justify-between rounded-md border bg-background px-2.5 py-2"
                        >
                          <span className="truncate text-sm">
                            {allowedUser}
                          </span>

                          {allowedUser.toLowerCase() !==
                            username.toLowerCase() && (
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 shrink-0"
                              onClick={() =>
                                removeUser(
                                  allowedUser
                                )
                              }
                              aria-label={`Remove ${allowedUser}`}
                            >
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      )
                    )
                  )}
                </div>

                <p className="text-[11px] leading-4 text-muted-foreground">
                  The host is always allowed to enter the room.
                </p>
              </div>
            )}

            {mode === "open" && (
              <p className="text-xs leading-5 text-muted-foreground">
                Anyone with the room ID can join.
              </p>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
