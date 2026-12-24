"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartIcon,
  LogOutIcon,
  PackageIcon,
  UserIcon,
  UserRoundIcon,
} from "lucide-react";

import { signOut } from "@/lib/auth-client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type UserNavClientProps = {
  session: {
    user?: {
      name?: string | null;
      email?: string;
    };
  } | null;
};

const getInitials = (name?: string | null, email?: string) => {
  const value = name?.trim() || email || "";

  if (!value) return "U";

  const parts = value.split(/\s+/).filter(Boolean);

  if (parts.length > 1) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }

  return value.slice(0, 2).toUpperCase();
};

const UserNavClient = ({ session }: UserNavClientProps) => {
  const router = useRouter();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace("/login");
    } catch (error) {
      console.error("Error Signing out...", error);
    }
  };

  if (!session) {
    return (
      <Button
        variant="ghost"
        size="icon"
        nativeButton={false}
        render={<Link href="/login" />}
        aria-label="Sign in"
      >
        <UserIcon />
      </Button>
    );
  }

  const name = session.user?.name || "Account";
  const email = session.user?.email || "";
  const initials = getInitials(session.user?.name, email);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full"
            aria-label="Open user menu"
          />
        }
      >
        <Avatar>
          <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-2">
            <div className="flex flex-col gap-0.5">
              <p className="text-foreground truncate text-sm font-medium">
                {name}
              </p>
              {email && (
                <p className="text-muted-foreground truncate text-xs font-normal">
                  {email}
                </p>
              )}
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link href="/profile" />}>
            <UserRoundIcon />
            Profile
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/orders" />}>
            <PackageIcon />
            Order History
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/favourites" />}>
            <HeartIcon />
            Favourites
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
          <LogOutIcon />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserNavClient;
