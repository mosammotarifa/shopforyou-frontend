"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  CreditCard,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  UserCircle,
  X,
} from "lucide-react";
import { signOut, useSession } from "@/lib/auth-client";
import {
  getServerCartCountSnapshot,
  readStoredCartCount,
  subscribeStore,
} from "@/lib/catalog";

type ResolvedRole = "customer" | "seller" | "admin";

interface NavItem {
  label: string;
  href: string;
}

interface RoleUiConfig {
  label: string;
  avatarBg: string;
  badgeClass: string;
  dashboardHref: string;
  dashboardLabel: string;
  extraNavLink: NavItem;
  menuItems: { label: string; href: string; icon: typeof User }[];
}

const PUBLIC_NAV_LINKS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Categories", href: "/categories" },
  { label: "Stores", href: "/stores" },
];

const ROLE_CONFIG: Record<ResolvedRole, RoleUiConfig> = {
  customer: {
    label: "Customer",
    avatarBg: "bg-indigo-600",
    badgeClass: "bg-indigo-100 text-indigo-700",
    dashboardHref: "/account",
    dashboardLabel: "My Account",
    extraNavLink: { label: "Orders", href: "/orders" },
    menuItems: [
      { label: "My Profile", href: "/account/profile", icon: UserCircle },
      { label: "Account Overview", href: "/account", icon: User },
      { label: "My Orders", href: "/orders", icon: Package },
      { label: "My Payments", href: "/payments", icon: CreditCard },
      { label: "Wishlist", href: "/wishlist", icon: Heart },
      { label: "Saved Addresses", href: "/account/addresses", icon: MapPin },
    ],
  },
  seller: {
    label: "Seller",
    avatarBg: "bg-amber-600",
    badgeClass: "bg-amber-100 text-amber-800",
    dashboardHref: "/seller/dashboard",
    dashboardLabel: "Seller Hub",
    extraNavLink: { label: "Seller Hub", href: "/seller/dashboard" },
    menuItems: [
      { label: "My Profile", href: "/seller/profile", icon: UserCircle },
      {
        label: "Seller Dashboard",
        href: "/seller/dashboard",
        icon: LayoutDashboard,
      },
      { label: "My Store", href: "/seller/store", icon: Store },
      { label: "Seller Products", href: "/seller/products", icon: Package },
      { label: "Customer Account", href: "/account", icon: User },
    ],
  },
  admin: {
    label: "Admin",
    avatarBg: "bg-emerald-600",
    badgeClass: "bg-emerald-100 text-emerald-800",
    dashboardHref: "/admin/dashboard",
    dashboardLabel: "Admin Console",
    extraNavLink: { label: "Admin Console", href: "/admin/dashboard" },
    menuItems: [
      { label: "My Profile", href: "/admin/profile", icon: UserCircle },
      {
        label: "Admin Dashboard",
        href: "/admin/dashboard",
        icon: ShieldCheck,
      },
      { label: "Pending Products", href: "/admin/products", icon: Package },
      { label: "Manage Stores", href: "/admin/stores", icon: Store },
      { label: "Manage Users", href: "/admin/users", icon: User },
    ],
  },
};

function resolveRole(rawRole?: string | null): ResolvedRole {
  if (rawRole === "admin") return "admin";
  if (rawRole === "seller") return "seller";
  return "customer";
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const bagCount = useSyncExternalStore(
    subscribeStore,
    readStoredCartCount,
    getServerCartCountSnapshot
  );

  const accountMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        setSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products"
    );
  };

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await signOut({
        fetchOptions: {
          onSuccess: () => {
            setAccountMenuOpen(false);
            setMobileMenuOpen(false);
            router.refresh();
          },
        },
      });
    } finally {
      setSigningOut(false);
    }
  };

  const displayName =
    session?.user?.name || session?.user?.email?.split("@")[0] || "Account";
  const firstName = displayName.split(" ")[0];
  const userInitial = displayName.charAt(0).toUpperCase();
  const role = resolveRole(session?.user?.role);
  const isAdmin = Boolean(session && role === "admin");
  const roleUi = ROLE_CONFIG[role];

  const navLinks = session
    ? [...PUBLIC_NAV_LINKS, roleUi.extraNavLink]
    : PUBLIC_NAV_LINKS;

  const isLinkActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      {/* Promo Announcement Bar */}
      <div className="border-b border-zinc-800/80 bg-zinc-950 text-zinc-200">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-center px-4 text-[11px] font-medium tracking-wide sm:text-xs">
          <span className="inline-flex items-center gap-1.5 truncate">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              Free express shipping over $75 · New members save 15% on first order
            </span>
          </span>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 w-full border-b border-zinc-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu Button + Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-100 lg:hidden transition-colors"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <Link href="/" className="flex items-center gap-2.5 group">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-950 text-amber-400 shadow-sm transition-transform duration-200 group-hover:scale-105">
                <ShoppingBag className="h-4.5 w-4.5" />
              </span>
              <span className="text-lg font-bold tracking-tight text-zinc-950">
                ShopForYou
              </span>
            </Link>
          </div>

          {/* Center: Role-Aware Navigation Links */}
          <nav
            aria-label="Main navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {navLinks.map((item) => {
              const active = isLinkActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative whitespace-nowrap py-5 text-sm font-medium transition-colors ${
                    active
                      ? "text-zinc-950"
                      : "text-zinc-500 hover:text-zinc-950"
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-zinc-950" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right: Search, Bag, Auth */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <form
              onSubmit={handleSearchSubmit}
              className="relative hidden xl:block w-52"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="h-9 w-full rounded-lg border border-zinc-200/90 bg-zinc-50/80 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none transition-colors"
              />
            </form>

            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label="Search products"
              aria-expanded={searchOpen}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-700 transition-colors xl:hidden ${
                searchOpen ? "bg-zinc-100 text-zinc-950" : "hover:bg-zinc-100"
              }`}
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            {!isAdmin && (
              <Link
                href="/cart"
                aria-label="Shopping bag"
                className="inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 transition-colors"
              >
                <ShoppingBag className="h-4.5 w-4.5 text-zinc-800" />
                <span className="hidden sm:inline">Bag</span>
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold transition-colors ${
                    bagCount > 0
                      ? "bg-zinc-950 text-white"
                      : "bg-zinc-200/80 text-zinc-700"
                  }`}
                >
                  {bagCount}
                </span>
              </Link>
            )}

            <span
              className="hidden sm:block h-5 w-px bg-zinc-200"
              aria-hidden="true"
            />

            {/* Better Auth Role-Aware Controls */}
            {isPending ? (
              <div className="hidden sm:flex items-center">
                <div className="h-9 w-24 animate-pulse rounded-lg bg-zinc-100" />
              </div>
            ) : session ? (
              <div className="relative hidden sm:block" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((prev) => !prev)}
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200/90 bg-white pl-1.5 pr-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-semibold text-white ${roleUi.avatarBg}`}
                  >
                    {userInitial}
                  </span>
                  <span className="max-w-[96px] truncate text-xs font-semibold text-zinc-900">
                    {firstName}
                  </span>
                  <span
                    className={`hidden md:inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleUi.badgeClass}`}
                  >
                    {roleUi.label}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                      accountMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {accountMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-zinc-200 bg-white p-2 shadow-xl ring-1 ring-black/5"
                  >
                    <div className="rounded-xl bg-zinc-50 px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-zinc-950">
                          {displayName}
                        </p>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleUi.badgeClass}`}
                        >
                          {role === "seller" && <Store className="h-2.5 w-2.5" />}
                          {role === "admin" && (
                            <ShieldCheck className="h-2.5 w-2.5" />
                          )}
                          {roleUi.label}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-zinc-500">
                        {session.user.email}
                      </p>
                    </div>

                    <div className="mt-1.5 space-y-0.5">
                      {roleUi.menuItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            onClick={() => setAccountMenuOpen(false)}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
                          >
                            <Icon className="h-3.5 w-3.5 text-zinc-500" />
                            {item.label}
                          </Link>
                        );
                      })}
                    </div>

                    <div className="mt-1.5 border-t border-zinc-100 pt-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        {signingOut ? "Signing out..." : "Sign out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5">
                <Link
                  href="/sign-in"
                  className={`inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3 text-sm font-medium transition-colors ${
                    pathname === "/sign-in"
                      ? "bg-zinc-100 text-zinc-950"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
                  }`}
                >
                  Sign in
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex h-9 items-center whitespace-nowrap rounded-lg bg-zinc-950 px-3.5 text-sm font-medium text-white shadow-sm hover:bg-zinc-800 transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Expandable Search Bar (for < xl screens) */}
        {searchOpen && (
          <div className="border-t border-zinc-100 bg-white px-4 py-3 xl:hidden">
            <form
              onSubmit={handleSearchSubmit}
              className="relative mx-auto max-w-2xl"
            >
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                aria-label="Search products"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-zinc-400 hover:text-zinc-700"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-200 bg-white px-4 pb-5 pt-3 lg:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((item) => {
                const active = isLinkActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="mt-4 border-t border-zinc-100 pt-4">
              {session ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-zinc-50 p-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white ${roleUi.avatarBg}`}
                      >
                        {userInitial}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="truncate text-sm font-semibold text-zinc-900">
                            {displayName}
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${roleUi.badgeClass}`}
                          >
                            {roleUi.label}
                          </span>
                        </div>
                        <p className="truncate text-xs text-zinc-500">
                          {session.user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      disabled={signingOut}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign out
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {roleUi.menuItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-2 rounded-xl border border-zinc-200/80 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          <Icon className="h-3.5 w-3.5 text-zinc-500" />
                          <span className="truncate">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/sign-in"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-10 items-center justify-center gap-1.5 rounded-xl border border-zinc-200 text-sm font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    <User className="h-4 w-4" />
                    Sign in
                  </Link>
                  <Link
                    href="/sign-up"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-10 items-center justify-center rounded-xl bg-zinc-950 text-sm font-medium text-white hover:bg-zinc-800"
                  >
                    Sign up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>
    </>
  );
}
