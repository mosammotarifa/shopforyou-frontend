"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";

interface AuthShellProps {
  badge: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export default function AuthShell({
  badge,
  title,
  subtitle,
  children,
}: AuthShellProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.refresh();
        },
      },
    });
  };

  return (
    <main className="flex-1 bg-[#fafaf9] py-10 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xl lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="relative flex flex-col justify-between bg-zinc-950 p-8 text-white sm:p-10 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-white hover:text-amber-300 transition-colors"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/10 text-amber-400">
                  <ShoppingBag className="h-3.5 w-3.5" />
                </span>
                ShopForYou
              </Link>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                {badge}
              </div>
            </div>

            <h1 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">
              ShopForYou Member Access
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              Sign in or create an account to save your bag, track orders in
              real time, and enjoy 15% off your first purchase.
            </p>

            <ul className="mt-8 space-y-3.5 text-sm text-zinc-200">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                Express checkout & saved order history
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                Early access to seasonal product drops
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-400" />
                Free express shipping over $75
              </li>
            </ul>
          </div>

          <div className="mt-10 flex items-center gap-2.5 border-t border-zinc-800 pt-6 text-xs text-zinc-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span>Secured by Better Auth session encryption</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="p-8 sm:p-10 lg:col-span-7 flex flex-col justify-center">
          {isPending ? (
            <div className="space-y-4 py-8">
              <div className="h-6 w-40 animate-pulse rounded-lg bg-zinc-100" />
              <div className="h-4 w-64 animate-pulse rounded-lg bg-zinc-100" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-zinc-100 mt-6" />
              <div className="h-11 w-full animate-pulse rounded-xl bg-zinc-100" />
              <div className="h-11 w-full animate-pulse rounded-full bg-zinc-200 mt-4" />
            </div>
          ) : session ? (
            <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-600 text-base font-bold text-white">
                {(session.user.name || session.user.email)
                  .charAt(0)
                  .toUpperCase()}
              </div>
              <h2 className="mt-4 text-xl font-bold text-zinc-950">
                You&apos;re signed in
              </h2>
              <p className="mt-1 text-sm text-zinc-600">
                Signed in as{" "}
                <span className="font-semibold text-zinc-900">
                  {session.user.name || session.user.email}
                </span>
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">{session.user.email}</p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                  session.user.role === "seller"
                    ? "bg-amber-100 text-amber-800"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {session.user.role === "seller" ? "Seller Account" : "Customer Account"}
              </span>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <Link
                  href="/"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-sm font-semibold text-white hover:bg-zinc-800 transition-colors"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Continue Shopping
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-zinc-300 bg-white px-5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
                {title}
              </h2>
              <p className="mt-1.5 text-sm text-zinc-500">{subtitle}</p>
              <div className="mt-7">{children}</div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
