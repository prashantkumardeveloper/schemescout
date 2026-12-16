"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Button, Card, Input, Skeleton } from "@/components/ui/primitives";

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = await res.json();
    setStatus({ ok: res.ok, msg: data.message || data.error });
    setLoading(false);
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <h1 className="text-xl font-bold text-[#0F2942]">Set New Password</h1>
      {status && (
        <div
          className={`mt-4 rounded-xl border p-3 text-xs ${
            status.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {status.msg}
        </div>
      )}
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">New Password</label>
          <Input
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
          />
        </div>
        <Button type="submit" variant="primary" className="w-full" disabled={loading || !token}>
          {loading ? "Updating..." : "Update Password"}
        </Button>
      </form>
      <p className="mt-5 text-center text-xs">
        <Link href="/login" className="font-semibold text-[#059669] hover:underline">
          Go to Sign In
        </Link>
      </p>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4">
      <Link href="/" className="mb-6 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2942] text-emerald-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <span className="text-xl font-bold text-[#0F2942]">SchemeScout</span>
      </Link>
      <Suspense fallback={<Skeleton className="h-52 w-full max-w-md rounded-2xl" />}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
