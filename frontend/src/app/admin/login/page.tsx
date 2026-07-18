"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { createClient } from "@/lib/supabase/client";
import { isLocalMode } from "@/lib/mode";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const local = isLocalMode();
  const [email, setEmail] = useState(local ? "admin@local" : "");
  const [password, setPassword] = useState(local ? "admin123" : "");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (local) {
        // Local mode: authenticate against the on-disk admin credentials.
        const res = await fetch("/api/admin/local-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error ?? "Wrong email or password.");
        }
        router.push(searchParams.get("next") ?? "/admin/dashboard");
        router.refresh();
        return;
      }

      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw new Error("Wrong email or password.");

      // Only members of the admins table may enter.
      const { data: adminRow } = await supabase
        .from("admins")
        .select("id")
        .eq("auth_user_id", data.user.id)
        .maybeSingle();
      if (!adminRow) {
        await supabase.auth.signOut();
        throw new Error("This account doesn't have admin access.");
      }

      router.push(searchParams.get("next") ?? "/admin/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Login failed.");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@school.org"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />
      </div>
      <Button
        type="submit"
        disabled={loading}
        className="bg-gold text-ink hover:bg-gold/90 w-full font-semibold"
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </Button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden px-4">
      <AnimatedBlobs className="opacity-50" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="gradient-border shadow-premium relative z-10 w-full max-w-sm rounded-3xl p-8"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 w-fit rounded-2xl border border-white/10 bg-white/5 p-3">
            <KeyRound className="size-6 text-gold" aria-hidden />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            Control room
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            EL COMMERCIO 2026 · admin only
          </p>
        </div>
        <Suspense>
          <LoginForm />
        </Suspense>
        {isLocalMode() && (
          <p className="mt-6 rounded-lg border border-sky/20 bg-sky/5 p-3 text-center text-xs text-sky">
            Local test mode — sign in with{" "}
            <span className="font-mono text-white">admin@local</span> /{" "}
            <span className="font-mono text-white">admin123</span> (pre-filled).
            Connect Supabase for the real event.
          </p>
        )}
      </motion.div>
    </div>
  );
}
