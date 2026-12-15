"use client";

import Link from "next/link";
import { LogOut, Store, UserCog } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logoutAction } from "@/features/auth/server/actions";
import type { CurrentUser } from "@/features/auth/server/session";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
}

export function UserAvatar({ user }: { user: CurrentUser }) {
  return (
    <Avatar className="size-8 rounded-lg">
      <AvatarFallback className="rounded-lg">{initials(user.name)}</AvatarFallback>
    </Avatar>
  );
}

/** Account dropdown. Pass `trigger` to render a custom trigger element. */
export function UserMenu({
  user,
  trigger,
  side = "bottom",
}: {
  user: CurrentUser;
  trigger?: React.ReactElement;
  side?: "bottom" | "right" | "top";
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={trigger ?? <button type="button" className="rounded-lg" aria-label="Account" />}
      >
        {trigger ? undefined : <UserAvatar user={user} />}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="text-sm font-medium text-foreground">{user.name}</div>
            <div className="truncate text-xs">{user.email}</div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/admin" />}>
          <Store />
          All stores
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/admin/account" />}>
          <UserCog />
          Account settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => logoutAction()}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
