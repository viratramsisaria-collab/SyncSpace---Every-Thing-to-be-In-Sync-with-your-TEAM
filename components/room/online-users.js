"use client";

import {
Crown,
Shield,
User,
Users,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function OnlineUsers({
users = [],
username,
role,
onChangeRole,
onTransferHost,
}) {
const isHost =
role === "host";

function getRoleIcon(
userRole
) {
if (
userRole === "host"
) {
return ( <Crown className="h-3.5 w-3.5" />
);
}


if (
  userRole === "co-host"
) {
  return (
    <Shield className="h-3.5 w-3.5" />
  );
}

return (
  <User className="h-3.5 w-3.5" />
);


}

function getRoleLabel(
userRole
) {
if (
userRole === "host"
) {
return "Host";
}


if (
  userRole === "co-host"
) {
  return "Co-host";
}

return "Member";


}

return ( <div className="flex flex-col"> <div className="flex items-center justify-between border-b px-4 py-3"> <div className="flex items-center gap-2"> <Users className="h-4 w-4 text-muted-foreground" />


      <span className="text-sm font-medium">
        Online Users
      </span>
    </div>

    <Badge variant="secondary">
      {users.length}
    </Badge>
  </div>

  <div className="space-y-2 p-3">
    {users.length === 0 ? (
      <div className="flex items-center justify-center py-8">
        <p className="text-center text-sm text-muted-foreground">
          No users online.
        </p>
      </div>
    ) : (
      users.map((user) => {
        const isCurrentUser =
          user.username ===
          username;

        const canManage =
          isHost &&
          !isCurrentUser &&
          user.role !==
            "host";

        return (
          <div
            key={
              user.socketId
            }
            className="rounded-lg border bg-background p-3"
          >
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {user.username
                    ?.charAt(0)
                    ?.toUpperCase() ||
                    "?"}
                </div>

                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {user.username ||
                    "Anonymous"}

                  {isCurrentUser && (
                    <span className="ml-1 text-xs text-muted-foreground">
                      (you)
                    </span>
                  )}
                </p>

                <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  {getRoleIcon(
                    user.role
                  )}

                  <span>
                    {getRoleLabel(
                      user.role
                    )}
                  </span>
                </div>
              </div>
            </div>

            {canManage && (
              <div className="mt-3 grid gap-1">
                {user.role ===
                  "member" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      onChangeRole(
                        user.username,
                        "co-host"
                      )
                    }
                  >
                    <Shield className="mr-2 h-3.5 w-3.5" />

                    Make co-host
                  </Button>
                )}

                {user.role ===
                  "co-host" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      onChangeRole(
                        user.username,
                        "member"
                      )
                    }
                  >
                    <User className="mr-2 h-3.5 w-3.5" />

                    Remove co-host
                  </Button>
                )}

                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    onTransferHost(
                      user.username
                    )
                  }
                >
                  <Crown className="mr-2 h-3.5 w-3.5" />

                  Transfer host
                </Button>
              </div>
            )}
          </div>
        );
      })
    )}
  </div>
</div>


);
}
