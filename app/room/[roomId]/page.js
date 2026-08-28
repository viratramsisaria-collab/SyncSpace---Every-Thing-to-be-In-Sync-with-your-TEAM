import { redirect } from "next/navigation";

import RoomShell from "@/components/room/room-shell";

export default async function RoomPage({ params, searchParams }) {
  const { roomId } = await params;
  const { username } = await searchParams;

  const cleanRoomId =
    typeof roomId === "string"
      ? decodeURIComponent(roomId).trim()
      : "";

  const cleanUsername =
    typeof username === "string"
      ? decodeURIComponent(username).trim()
      : "";

  if (!cleanRoomId || !cleanUsername) {
    redirect("/");
  }

  if (
    cleanUsername.length < 2 ||
    cleanUsername.length > 24
  ) {
    redirect("/");
  }

  if (
    cleanRoomId.length < 2 ||
    cleanRoomId.length > 40
  ) {
    redirect("/");
  }

  return (
    <RoomShell
      roomId={cleanRoomId}
      username={cleanUsername}
    />
  );
}