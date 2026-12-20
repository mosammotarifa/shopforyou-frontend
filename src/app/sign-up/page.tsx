"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  ShoppingBag,
  Store,
} from "lucide-react";
import { signUp } from "@/lib/auth-client";
import type { UserRole } from "@/lib/auth";
import AuthShell from "@/component/shared/auth-shell";
import { useToast } from "@/hooks/useToast";
import { signUpSchema } from "@/validators";

const signUpWithConfirmSchema = signUpSchema
  .extend({
    confirmPassword: z.string().min(1, "Please confirm your password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

type SignUpFormWithConfirm = z.infer<typeof signUpWithConfirmSchema>;

const ROLE_OPTIONS: {
  value: UserRole;
  label: string;
  description: string;
  icon: "customer" | "seller";
}[] = [
  {
    value: "customer",
    label: "Customer",
    description: "Browse curated drops, save favorites & track orders.",
    icon: "customer",
  },
  {
    value: "seller",
    label: "Seller",
    description: "List products, manage store inventory & fulfill orders.",
    icon: "seller",
  },
];

export default function SignUpPage() {
  const router = useRouter();
  const toast = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    setValue,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormWithConfirm>({
    resolver: zodResolver(signUpWithConfirmSchema),
    defaultValues: {
      role: "customer",
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const role = useWatch({ control, name: "role" });

  const onSubmit = async (values: SignUpFormWithConfirm) => {
    setServerError(null);
    try {
      const { error: authError } = await signUp.email({
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        role: values.role,
      });

      if (authError) {
        const message = authError.message || "Could not create your account.";
        setServerError(message);
        toast.error("Registration failed", message);
        return;
      }

      toast.success("Account created successfully");

      const rawCallback = new URLSearchParams(window.location.search).get(
        "callbackUrl"
      );
      const safeCallback =
        rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
          ? rawCallback
          : null;

      router.push(
        safeCallback ?? (values.role === "seller" ? "/seller/dashboard" : "/")
      );
      router.refresh();
    } catch {
      const msg = "Unable to create account right now. Please try again.";
      setServerError(msg);
      toast.error("Registration error", msg);
    }
  };

  return (
    <AuthShell
      badge="New Member · Save 15%"
      title="Create your account"
      subtitle="Choose whether you're joining ShopForYou as a Customer or a Seller."
    >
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

        {/* Role Selector (Customer / Seller) */}
        <div>
          <span
            id="signup-role-label"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Account role
          </span>
          <div
            role="radiogroup"
            aria-labelledby="signup-role-label"
            className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {ROLE_OPTIONS.map((option) => {
              const selected = role === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() =>
                    setValue("role", option.value, { shouldValidate: true })
                  }
                  className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all ${
                    selected
                      ? "border-zinc-950 bg-zinc-950/5 ring-2 ring-zinc-950/15"
                      : "border-zinc-200 bg-zinc-50/70 hover:border-zinc-300 hover:bg-white"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        selected
                          ? "bg-zinc-950 text-amber-400"
                          : "bg-white text-zinc-700 border border-zinc-200"
                      }`}
                    >
                      {option.icon === "customer" ? (
                        <ShoppingBag className="h-4 w-4" />
                      ) : (
                        <Store className="h-4 w-4" />
                      )}
                    </span>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        selected
                          ? "border-zinc-950 bg-zinc-950 text-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </span>
                  </div>
                  <span className="mt-2.5 text-sm font-semibold text-zinc-950">
                    {option.label}
                  </span>
                  <span className="mt-0.5 text-xs leading-relaxed text-zinc-500">
                    {option.description}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-name"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            {role === "seller" ? "Store or full name" : "Full name"}
          </label>
          <input
            id="signup-name"
            type="text"
            autoComplete="name"
            placeholder={
              role === "seller" ? "Nordic Craft Studio" : "Alex Morgan"
            }
            {...register("name")}
            className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none transition-colors"
          />
          {errors.name && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Email address
          </label>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            {...register("email")}
            className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none transition-colors"
          />
          {errors.email && (
            <p className="mt-1 text-xs font-medium text-rose-600">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                {...register("password")}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-3.5 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-confirm"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Confirm password
            </label>
            <input
              id="signup-confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Re-enter password"
              {...register("confirmPassword")}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none transition-colors"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 text-sm font-semibold text-white shadow-sm hover:bg-zinc-800 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating {role} account...
            </>
          ) : (
            <>
              Create {role === "seller" ? "Seller" : "Customer"} account
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="pt-2 text-center text-sm text-zinc-600">
          Already have an account?{" "}
          <Link
            href="/sign-in"
            className="font-semibold text-zinc-950 underline underline-offset-4 hover:text-indigo-600"
          >
            Sign in
          </Link>
        </p>
      </form>
    </AuthShell>
  );
}
