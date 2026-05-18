"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

/**
 * Wraps a dashboard page. Redirects to /login if unauthenticated,
 * or to the correct dashboard if the user's role doesn't match.
 */
export function RequireAuth({
  role,
  children,
}: {
  role?: "ADMIN" | "ORGANIZER" | "MEMBER";
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    if (role && user.role !== role) {
      // Wrong role — send them to their own dashboard
      const map: Record<string, string> = {
        ADMIN: "/dashboard/admin",
        ORGANIZER: "/dashboard/organizer",
        MEMBER: "/dashboard/member",
      };
      router.replace(map[user.role] ?? "/");
    }
  }, [user, role, router]);

  if (!user) return null;
  if (role && user.role !== role) return null;

  return <>{children}</>;
}
