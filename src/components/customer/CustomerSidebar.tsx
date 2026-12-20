"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  Heart,
  LogOut,
  MapPin,
  Package,
  RotateCcw,
  User,
  UserCircle,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";

const CUSTOMER_NAV_ITEMS = [
  { label: "Overview", href: "/account", icon: User },
  { label: "Profile", href: "/account/profile", icon: UserCircle },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Payments", href: "/payments", icon: CreditCard },
  { label: "Refunds", href: "/account/refunds", icon: RotateCcw },
  { label: "Orders", href: "/orders", icon: Package },
  { label: "Wishlist", href: "/wishlist", icon: Heart },
];

export default function CustomerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/");
            router.refresh();
          },
        },
      });
    } finally {
      setSigningOut(false);
    }
  };

  const displayName =
    session?.user?.name || session?.user?.email?.split("@")[0] || "Customer";
  const userInitial = displayName.charAt(0).toUpperCase();

  return (
    <aside className="w-full shrink-0 lg:w-64">
      {/* Mobile Horizontal Pill Navigation */}
      <nav
        aria-label="Customer account navigation"
        className="flex gap-2 overflow-x-auto pb-2 lg:hidden"
      >
        {CUSTOMER_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/account"
              ? pathname === "/account"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "bg-zinc-950 text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop Account Sidebar Card */}
      <div className="hidden rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs lg:block">
        {isPending ? (
          <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-zinc-100" />
            <div className="space-y-1.5 flex-1">
              <div className="h-3.5 w-24 animate-pulse rounded bg-zinc-100" />
              <div className="h-3 w-32 animate-pulse rounded bg-zinc-100" />
            </div>
          </div>
        ) : session ? (
          <div className="flex items-center gap-3 border-b border-zinc-100 pb-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-semibold text-white">
              {userInitial}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-zinc-950">
                {displayName}
              </p>
              <p className="truncate text-xs text-zinc-500">
                {session.user.email}
              </p>
            </div>
          </div>
        ) : (
          <div className="border-b border-zinc-100 pb-4">
            <p className="text-sm font-semibold text-zinc-950">Guest Session</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              Sign in to manage orders and saved items.
            </p>
            <Link
              href="/sign-in"
              className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-lg bg-zinc-950 text-xs font-medium text-white hover:bg-zinc-800 transition-colors"
            >
              Sign in
            </Link>
          </div>
        )}

        <nav
          aria-label="Customer account navigation"
          className="mt-3 space-y-1"
        >
          {CUSTOMER_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/account"
                ? pathname === "/account"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-amber-400" : "text-zinc-500"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {session && (
          <div className="mt-4 border-t border-zinc-100 pt-3">
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition-colors"
            >
              <LogOut className="h-4 w-4" />
              {signingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
