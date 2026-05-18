"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { login } from "@/lib/api";
import { useAuth, dashboardFor } from "@/lib/auth-context";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function LoginPage() {
  const router = useRouter();
  const { user, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect already-logged-in users away from this page
  useEffect(() => {
    if (user) router.replace(dashboardFor(user.role));
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await login(email, password);
      signIn(res.token, res.user);
      router.push(dashboardFor(res.user.role));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  // Don't flash the form if we're about to redirect
  if (user) return null;

  return (
    <div className="max-w-sm mx-auto mt-12">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-900">Sign in</h1>
        <p className="text-sm text-stone-500 mt-1">Access your CDMS account.</p>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" id="form-login">
          <Input
            label="Email"
            id="input-login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Input
            label="Password"
            id="input-login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <Button id="btn-login-submit" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Card>
      <p className="text-sm text-stone-500 mt-4 text-center">
        No account?{" "}
        <Link href="/register" className="text-stone-900 font-medium hover:underline">
          Register
        </Link>
      </p>
      <div className="mt-6 border border-stone-100 rounded p-3 text-xs font-mono text-stone-500 space-y-1">
        <p className="font-semibold text-stone-700 mb-2 font-sans">Seed accounts</p>
        <p>admin@cdms.sn / admin123</p>
        <p>organizer@cdms.sn / org123</p>
        <p>member@cdms.sn / member123</p>
      </div>
    </div>
  );
}
