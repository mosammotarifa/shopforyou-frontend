"use client";

import React, { useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Store as StoreIcon,
} from "lucide-react";
import { getStores } from "@/services/store.service";
import { getProducts } from "@/services/product.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function StoreDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const fetchStoreAndProducts = useCallback(async () => {
    const [stores, productRes] = await Promise.all([
      getStores(),
      getProducts({ limit: 50 }),
    ]);
    const matchedStore = stores.find((s) => s.slug === slug) ?? null;
    const storeProducts = matchedStore
      ? productRes.data.products.filter((p) => p.storeId === matchedStore._id)
      : [];
    return { store: matchedStore, products: storeProducts };
  }, [slug]);

  const { data, error, loading, refetch } = useAsyncData(
    fetchStoreAndProducts,
    `store:${slug}`
  );

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/stores"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Stores
      </Link>

      {loading ? (
        <div className="mt-6 space-y-6">
          <div className="h-44 w-full animate-pulse rounded-3xl bg-zinc-200/70" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-white"
              />
            ))}
          </div>
        </div>
      ) : error ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-3xl border border-rose-200 bg-rose-50/70 px-6 py-16 text-center">
          <AlertCircle className="h-7 w-7 text-rose-600" />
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
      ) : !data?.store ? (
        <div className="mt-6 rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <StoreIcon className="mx-auto h-8 w-8 text-zinc-400" />
          <h1 className="mt-3 text-lg font-bold text-zinc-950">
            Store &ldquo;{slug}&rdquo; not found
          </h1>
          <Link
            href="/stores"
            className="mt-4 inline-flex h-9 items-center rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white"
          >
            Browse All Stores
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          <section className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xs">
            <div className="relative h-40 w-full bg-zinc-950">
              {data.store.banner && (
                <Image
                  src={data.store.banner}
                  alt={data.store.name}
                  width={1200}
                  height={300}
                  unoptimized
                  className="h-full w-full object-cover opacity-80"
                />
              )}
            </div>
            <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-zinc-950 text-amber-400">
                  {data.store.logo ? (
                    <Image
                      src={data.store.logo}
                      alt={data.store.name}
                      width={56}
                      height={56}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <StoreIcon className="h-7 w-7" />
                  )}
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                    {data.store.status} Storefront
                  </span>
                  <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
                    {data.store.name}
                  </h1>
                  {data.store.description && (
                    <p className="mt-1 max-w-2xl text-sm text-zinc-600">
                      {data.store.description}
                    </p>
                  )}
                </div>
              </div>

              <Link
                href="/products"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
              >
                All Products
              </Link>
            </div>
          </section>

          {data.products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-white px-6 py-14 text-center">
              <Package className="h-6 w-6 text-zinc-400" />
              <p className="mt-3 text-sm font-medium text-zinc-900">
                No products listed by {data.store.name} yet
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.products.map((product) => {
                const variant = product.variants[0];
                const price = variant?.discountPrice ?? variant?.price;
                return (
                  <Link
                    key={product._id}
                    href={`/products/${product._id}`}
                    className="group overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs hover:shadow-md transition-all"
                  >
                    <div className="aspect-[4/3] w-full bg-zinc-100 flex items-center justify-center overflow-hidden">
                      {product.images[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          width={400}
                          height={300}
                          unoptimized
                          className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <ShoppingBag className="h-10 w-10 text-zinc-300" />
                      )}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between text-xs text-zinc-500">
                        <span>{product.brand || "Featured"}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-zinc-800">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {(product.averageRating ?? 0).toFixed(1)}
                        </span>
                      </div>
                      <h2 className="mt-2 font-semibold text-zinc-950 line-clamp-1">
                        {product.name}
                      </h2>
                      {price !== undefined && (
                        <p className="mt-2 text-lg font-bold text-zinc-950">
                          ${price.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
