"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { register } from "@/lib/api";
import { useAuth, dashboardFor } from "@/lib/auth-context";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function RegisterPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect already-logged-in users
  useEffect(() => {
    if (user) router.replace(dashboardFor(user.role));
  }, [user, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(email, password, name, phone);
      router.push("/login");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  if (user) return null;

  return (
    <div className="max-w-sm mx-auto mt-12">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-900">Create account</h1>
        <p className="text-sm text-stone-500 mt-1">Join CDMS as a community member.</p>
      </div>
      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4" id="form-register">
          <Input
            label="Full Name"
            id="input-reg-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="Aminata Diallo"
          />
          <Input
            label="Email"
            id="input-reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="aminata@example.com"
          />
          <Input
            label="Phone"
            id="input-reg-phone"
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+221 77 000 0000"
          />
          <Input
            label="Password"
            id="input-reg-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          <Button id="btn-register-submit" type="submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </Card>
      <p className="text-sm text-stone-500 mt-4 text-center">
        Already have an account?{" "}
        <Link href="/login" className="text-stone-900 font-medium hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
