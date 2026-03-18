"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = await signIn("credentials", {
      identifier,
      password,
      redirect: false
    });

    if (!result?.ok) {
      setError("Invalid credentials");
      return;
    }

    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();
    const user = session?.user;
    if (user?.role === "ADMIN") router.push("/admin");
    else if (user?.status === "ACTIVE") router.push("/dashboard");
    else router.push("/dashboard/kyc");
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <form className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-lg" onSubmit={onSubmit}>
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white">SV</div>
          <h1 className="mt-4 font-display text-4xl">Sign in to your account</h1>
        </div>
        <div className="mt-8 space-y-4">
          <Input placeholder="Email or phone" value={identifier} onChange={(event) => setIdentifier(event.target.value)} />
          <div className="space-y-2">
            <Input placeholder="Password" type={show ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} />
            <button className="text-sm text-primary" onClick={() => setShow((current) => !current)} type="button">
              {show ? "Hide" : "Show"} password
            </button>
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="text-right text-sm text-primary">Forgot password?</div>
          <Button className="w-full" type="submit">
            Sign In
          </Button>
          <div className="flex items-center gap-4 text-sm text-[var(--ink-muted)]">
            <span className="h-px flex-1 bg-[var(--border)]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>
          <Link className="block text-center text-primary" href="/register">
            Register as buyer →
          </Link>
        </div>
      </form>
    </div>
  );
}
