"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Heart,
  Loader2,
  RefreshCw,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { getWishlist, removeFromWishlist } from "@/services/wishlist.service";
import { getProducts } from "@/services/product.service";
import type { Product } from "@/types/product.types";
import { useAsyncData } from "@/lib/use-async-data";

export default function WishlistPage() {
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchWishlistData = useCallback(async () => {
    const [wishlist, productsRes] = await Promise.all([
      getWishlist(),
      getProducts({ limit: 50 }).catch(() => null),
    ]);
    const productMap = new Map<string, Product>();
    productsRes?.data.products.forEach((p) => productMap.set(p._id, p));
    return { wishlist, productMap };
  }, []);

  const { data, error, loading, refetch } = useAsyncData(
    fetchWishlistData,
    "wishlist"
  );

  const handleRemove = async (productId: string) => {
    setActionError(null);
    setRemovingId(productId);
    try {
      await removeFromWishlist(productId);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not remove item."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const items = data?.wishlist.items ?? [];

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
          Wishlist
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Keep track of your saved products and move them to your bag when
          you&apos;re ready.
        </p>
      </div>

      {actionError && (
        <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {actionError}
        </p>
      )}

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl bg-white border border-zinc-200"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/70 px-6 py-16 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-3 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
            <Heart className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            Your wishlist is empty
          </h2>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Save products while browsing to compare prices and keep favorites in
            one place.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            Browse Products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const product = data?.productMap.get(item.productId);
            const variant = product?.variants[0];
            const price = variant?.discountPrice ?? variant?.price;

            return (
              <article
                key={item._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
              >
                <Link
                  href={`/products/${item.productId}`}
                  className="flex aspect-[4/3] w-full items-center justify-center bg-zinc-100 overflow-hidden"
                >
                  {product?.images?.[0] ? (
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      width={400}
                      height={300}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ShoppingBag className="h-10 w-10 text-zinc-300" />
                  )}
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <Link
                    href={`/products/${item.productId}`}
                    className="text-base font-semibold text-zinc-950 hover:text-indigo-600 line-clamp-1"
                  >
                    {product?.name ?? `Product #${item.productId}`}
                  </Link>
                  {price !== undefined && (
                    <p className="mt-1 text-sm font-bold text-zinc-950">
                      ${price.toFixed(2)}
                    </p>
                  )}

                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <Link
                      href={`/products/${item.productId}`}
                      className="inline-flex h-9 flex-1 items-center justify-center rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      View Product
                    </Link>
                    <button
                      type="button"
                      disabled={removingId === item.productId}
                      onClick={() => handleRemove(item.productId)}
                      aria-label="Remove from wishlist"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-500 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                    >
                      {removingId === item.productId ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
