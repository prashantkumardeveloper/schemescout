"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { loginSchema } from "@/lib/validation";
import type { z } from "zod";
import { Button, Card, Input } from "@/components/ui/primitives";
import { useApp } from "@/components/providers/LanguageProvider";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useApp();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginValues) {
    setServerError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) {
      setServerError(data.error || "Sign in failed.");
      return;
    }

    toast({ title: "Welcome back!", description: `Signed in as ${data.user.name}`, variant: "success" });

    if (data.user.role === "ADMIN") {
      router.push("/admin");
    } else if (data.user.role === "OPERATOR") {
      router.push("/operator");
    } else {
      router.push("/dashboard");
    }
    router.refresh();
  }

  function fillDemo(email: string) {
    setValue("email", email);
    setValue("password", "Demo@12345");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link href="/" className="mb-6 flex items-center gap-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2942] text-emerald-400">
          <ShieldCheck className="h-6 w-6" />
        </div>
        <span className="text-xl font-bold text-[#0F2942]">
          Scheme<span className="text-[#059669]">Scout</span>
        </span>
      </Link>

      <Card className="w-full max-w-md p-6 sm:p-8">
        <h1 className="text-xl font-bold text-[#0F2942]">Sign in to SchemeScout</h1>
        <p className="mt-1 text-sm text-slate-600">
          Access your household profile, documents, and eligibility tracker.
        </p>

        {serverError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
            <Input type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              <Link href="/forgot-password" className="text-xs font-medium text-[#059669] hover:underline">
                Forgot password?
              </Link>
            </div>
            <Input type="password" placeholder="••••••••" {...register("password")} />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <p className="text-xs font-semibold text-slate-700">Synthetic Demo Accounts (Password: Demo@12345)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fillDemo("citizen@schemescout.demo")}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Citizen Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo("operator@schemescout.demo")}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              CSC Operator Demo
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@schemescout.demo")}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-600">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-[#059669] hover:underline">
            Create household account
          </Link>
        </p>
      </Card>
    </div>
  );
}
