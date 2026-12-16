"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldCheck } from "lucide-react";
import { registerSchema } from "@/lib/validation";
import type { z } from "zod";
import { Button, Card, Input, Select } from "@/components/ui/primitives";
import { useApp } from "@/components/providers/LanguageProvider";

type RegisterValues = z.input<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useApp();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { preferredLanguage: "en" },
  });

  async function onSubmit(values: RegisterValues) {
    setServerError(null);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = await res.json();
    if (!res.ok) {
      setServerError(data.error || "Registration failed.");
      return;
    }

    toast({ title: "Account created!", description: "Let's set up your household profile.", variant: "success" });
    router.push("/dashboard/households");
    router.refresh();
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
        <h1 className="text-xl font-bold text-[#0F2942]">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Register to build your household profile and check deterministic eligibility.
        </p>

        {serverError && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
            <Input placeholder="e.g. Ramesh Kumar" {...register("name")} />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
            <Input type="email" placeholder="you@example.com" {...register("email")} />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Phone (optional)</label>
              <Input placeholder="+91 9876543210" {...register("phone")} />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Language</label>
              <Select {...register("preferredLanguage")}>
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
            <Input type="password" placeholder="Minimum 8 characters" {...register("password")} />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          <Button type="submit" variant="secondary" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-600">
          Already registered?{" "}
          <Link href="/login" className="font-semibold text-[#0F2942] hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}
