"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";
import AuthShell from "@/component/shared/auth-shell";
import { useToast } from "@/hooks/useToast";
import { authClient } from "@/lib/auth-client";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/validators";

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setServerError(null);
    try {
      const client = authClient as unknown as {
        requestPasswordReset?: (opts: {
          email: string;
          redirectTo?: string;
        }) => Promise<{ error?: { message?: string } | null }>;
      };

      if (typeof client.requestPasswordReset === "function") {
        const res = await client.requestPasswordReset({
          email: values.email,
          redirectTo: `${window.location.origin}/sign-in`,
        });
        if (res?.error) {
          const message =
            res.error.message || "Could not send password reset email.";
          setServerError(message);
          toast.error("Reset request failed", message);
          return;
        }
      }

      setSubmittedEmail(values.email);
      toast.success(
        "Reset instructions sent",
        `If an account exists for ${values.email}, check your inbox.`
      );
    } catch {
      const msg = "Unable to request password reset right now.";
      setServerError(msg);
      toast.error("Reset error", msg);
    }
  };

  return (
    <AuthShell
      badge="Account Recovery"
      title="Reset your password"
      subtitle="Enter the email address associated with your ShopForYou account."
    >
      {submittedEmail ? (
        <div className="space-y-5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <h2 className="text-sm font-bold text-zinc-950">
                Check your email
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                If an account exists for{" "}
                <span className="font-semibold text-zinc-900">
                  {submittedEmail}
                </span>
                , we&apos;ve sent password reset instructions.
              </p>
            </div>
          </div>

          <Link
            href="/sign-in"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign in
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{serverError}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="forgot-email"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Email address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="forgot-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none transition-colors"
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.email.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 text-sm font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                Send Reset Link
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <p className="pt-2 text-center text-sm text-zinc-600">
            Remembered your password?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-zinc-950 underline underline-offset-4 hover:text-indigo-600"
            >
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthShell>
  );
}
