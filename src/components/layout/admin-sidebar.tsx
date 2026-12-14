"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { storeNav } from "@/config/admin-nav";
import type { CurrentUser } from "@/features/auth/server/session";
import type { StoreSummary } from "@/features/stores/types";
import { UserAvatar, UserMenu } from "./user-menu";

interface AdminSidebarProps {
  store: StoreSummary;
  stores: StoreSummary[];
  user: CurrentUser;
}

export function AdminSidebar({ store, stores, user }: AdminSidebarProps) {
  const pathname = usePathname();
  const base = `/admin/${store.slug}`;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <StoreSwitcher store={store} stores={stores} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {storeNav.map((item) => {
                const href = base + item.path;
                const isActive =
                  item.path === "" ? pathname === href : pathname.startsWith(href);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      tooltip={item.title}
                      render={<Link href={href} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserMenu
              user={user}
              side="right"
              trigger={
                <SidebarMenuButton size="lg">
                  <UserAvatar user={user} />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.name}</span>
                    <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                  </div>
                  <ChevronsUpDown className="ml-auto" />
                </SidebarMenuButton>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

function StoreSwitcher({ store, stores }: { store: StoreSummary; stores: StoreSummary[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}>
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
          {store.name[0]?.toUpperCase()}
        </div>
        <div className="grid flex-1 text-left text-sm leading-tight">
          <span className="truncate font-medium">{store.name}</span>
          <span className="truncate text-xs text-muted-foreground">{store.slug}</span>
        </div>
        <ChevronsUpDown className="ml-auto" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Stores</DropdownMenuLabel>
          {stores.map((s) => (
            <DropdownMenuItem key={s.id} render={<Link href={`/admin/${s.slug}`} />}>
              <span className="truncate">{s.name}</span>
              {s.id === store.id && <Check className="ml-auto" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href="/admin/new" />}>
          <Plus />
          Create store
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
