"use client";

import { Button } from "@/components/ui/button";
import { MoreHorizontal, UserCheck, UserMinus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toggleUserStatus, updateUserRole } from "@/app/actions/admin";
import { Role } from "@/generated/client";
import { useTransition } from "react";

interface UserDropdownActionsProps {
  user: {
    id: string;
    role: Role;
    suspendedAt: Date | null;
  };
}

export function UserDropdownActions({ user }: UserDropdownActionsProps) {
  const [isPending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={
        <Button variant="ghost" size="icon" disabled={isPending}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      } />
      <DropdownMenuContent align="end" className="w-[200px]">
        <DropdownMenuLabel>User Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={() => {
            startTransition(async () => {
              await toggleUserStatus(user.id, !user.suspendedAt);
            });
          }}
          render={
            <button className="flex items-center w-full">
              {user.suspendedAt ? <UserCheck className="mr-2 h-4 w-4" /> : <UserMinus className="mr-2 h-4 w-4" />}
              {user.suspendedAt ? "Reinstate" : "Suspend"}
            </button>
          } 
        />
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-[10px] uppercase tracking-widest font-bold opacity-50 py-1">
          Change Role
        </DropdownMenuLabel>
        {Object.values(Role).map((r) => (
          <DropdownMenuItem
            key={r}
            disabled={user.role === r || isPending}
            onClick={() => {
              startTransition(async () => {
                await updateUserRole(user.id, r);
              });
            }}
            render={
              <button className="w-full text-left">{r}</button>
            }
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
