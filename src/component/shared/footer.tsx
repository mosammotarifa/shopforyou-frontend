import Link from "next/link";
import { ShoppingBag, ShieldCheck, Truck, RotateCcw } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-zinc-950 text-zinc-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-zinc-800 pb-10 sm:grid-cols-3">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-amber-400">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Fast Express Delivery
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Complimentary tracked shipping on all orders over $75.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-amber-400">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                30-Day Easy Returns
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Changed your mind? Send it back hassle-free within 30 days.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-amber-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Protected Checkout
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Encrypted accounts powered by Better Auth and verified payments.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-zinc-950">
              <ShoppingBag className="h-4 w-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-white">
              ShopForYou
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/sign-in" className="hover:text-white transition-colors">
              Sign in
            </Link>
            <Link href="/sign-up" className="hover:text-white transition-colors">
              Sign up
            </Link>
            <span className="text-zinc-500">
              © {new Date().getFullYear()} ShopForYou. All rights reserved.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
