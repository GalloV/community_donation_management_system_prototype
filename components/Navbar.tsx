"use client";
import Link from "next/link";
import { useAuth, dashboardFor } from "@/lib/auth-context";

export function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <nav className="border-b border-stone-200 bg-white">
      <div className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-semibold text-stone-900 tracking-tight">
          CDMS
        </Link>
        <div className="flex items-center gap-6 text-sm text-stone-600">
          <Link href="/" className="hover:text-stone-900 transition-colors">
            Campaigns
          </Link>
          {user ? (
            <>
              <Link
                href={dashboardFor(user.role)}
                className="hover:text-stone-900 transition-colors"
              >
                Dashboard
              </Link>
              <span className="font-mono text-xs bg-stone-100 px-2 py-0.5 rounded">
                {user.role}
              </span>
              <button
                id="btn-logout"
                onClick={signOut}
                className="hover:text-stone-900 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-stone-900 transition-colors">
                Login
              </Link>
              <Link
                href="/register"
                className="border border-stone-200 rounded px-3 py-1 hover:bg-stone-50 transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
