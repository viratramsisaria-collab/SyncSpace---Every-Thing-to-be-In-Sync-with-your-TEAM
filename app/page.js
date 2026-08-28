"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Hash,
  MessageSquare,
  Users,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [error, setError] = useState("");

  function enterRoom(event) {
    event.preventDefault();

    const cleanUsername = username.trim();
    const cleanRoomId = roomId.trim();

    if (cleanUsername.length < 2) {
      setError("Username must be at least 2 characters.");
      return;
    }

    if (cleanUsername.length > 24) {
      setError("Username must be 24 characters or less.");
      return;
    }

    if (cleanRoomId.length < 2) {
      setError("Room ID must be at least 2 characters.");
      return;
    }

    if (cleanRoomId.length > 40) {
      setError("Room ID must be 40 characters or less.");
      return;
    }

    setError("");

    router.push(
      `/room/${encodeURIComponent(cleanRoomId)}?username=${encodeURIComponent(
        cleanUsername
      )}`
    );
  }

  function generateRoom() {
    const generated = `room-${Math.random()
      .toString(36)
      .slice(2, 8)}`;

    setRoomId(generated);
    setError("");
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

        <div className="absolute bottom-0 left-0 h-72 w-72 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col px-6">
        <header className="flex h-20 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Zap className="h-5 w-5" />
            </div>

            <span className="font-semibold tracking-tight">
              SyncSpace
            </span>
          </div>

          <Badge variant="outline" className="gap-2">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Real-time
          </Badge>
        </header>

        <div className="flex flex-1 items-center justify-center py-16">
          <div className="grid w-full items-center gap-16 lg:grid-cols-2">
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-xl"
            >
              <Badge variant="secondary" className="mb-5">
                No account required
              </Badge>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                One room.
                <br />

                <span className="text-muted-foreground">
                  Everything in sync.
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-lg leading-8 text-muted-foreground">
                Create a temporary collaborative workspace for
                chatting, planning tasks, and writing code together
                in real time.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <Feature
                  icon={MessageSquare}
                  title="Chat"
                  description="Talk live"
                />

                <Feature
                  icon={Users}
                  title="Board"
                  description="Plan together"
                />

                <Feature
                  icon={Hash}
                  title="Code"
                  description="Edit together"
                />
              </div>
            </motion.section>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
              }}
            >
              <Card className="mx-auto w-full max-w-md shadow-xl">
                <CardHeader className="space-y-1">
                  <h2 className="text-xl font-semibold">
                    Enter a workspace
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Pick a name and room ID to get started.
                  </p>
                </CardHeader>

                <CardContent>
                  <form
                    onSubmit={enterRoom}
                    className="space-y-5"
                  >
                    <div className="space-y-2">
                      <label
                        htmlFor="username"
                        className="text-sm font-medium"
                      >
                        Your name
                      </label>

                      <Input
                        id="username"
                        value={username}
                        onChange={(event) =>
                          setUsername(event.target.value)
                        }
                        placeholder="e.g. Alex"
                        maxLength={24}
                        autoComplete="off"
                        autoFocus
                      />

                      <p className="text-xs text-muted-foreground">
                        This is how other people in the room
                        will see you.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="room"
                        className="text-sm font-medium"
                      >
                        Room ID
                      </label>

                      <div className="flex gap-2">
                        <Input
                          id="room"
                          value={roomId}
                          onChange={(event) =>
                            setRoomId(event.target.value)
                          }
                          placeholder="e.g. my-project"
                          maxLength={40}
                          autoComplete="off"
                        />

                        <Button
                          type="button"
                          variant="outline"
                          onClick={generateRoom}
                        >
                          Generate
                        </Button>
                      </div>

                      <p className="text-xs text-muted-foreground">
                        If the room doesn't exist, it will be
                        created automatically.
                      </p>
                    </div>

                    {error && (
                      <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                        {error}
                      </p>
                    )}

                    <Button
                      type="submit"
                      size="lg"
                      className="w-full gap-2"
                    >
                      Enter Room
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>

        <footer className="flex h-16 items-center justify-center text-xs text-muted-foreground">
          Temporary rooms • No accounts • No setup
        </footer>
      </div>
    </main>
  );
}

function Feature({
  icon: Icon,
  title,
  description,
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card/50 p-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <Icon className="h-4 w-4" />
      </div>

      <div>
        <p className="text-sm font-medium">
          {title}
        </p>

        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}