"use client";

import Link from "next/link";
import { Button } from "../ui/button";
import { UserIcon } from "lucide-react";
import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

type UserNavClientProps = {
  session: any;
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
      <Button variant="ghost" size="icon">
        <Link href="/login">
          <UserIcon />
        </Link>
      </Button>
    );
  }

  return (
    <Button variant={"ghost"} onClick={handleSignOut}>
      Log out
    </Button>
  );
};

export default UserNavClient;
