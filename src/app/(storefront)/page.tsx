"use client";

import React, { useCallback, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  FolderTree,
  Heart,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store as StoreIcon,
  Truck,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { addToCart as addToRemoteCart } from "@/services/cart.service";
import { getCategories } from "@/services/category.service";
import {
  enrichProductsWithStores,
  getProducts,
} from "@/services/product.service";
import { getStores } from "@/services/store.service";
import { useAsyncData } from "@/lib/use-async-data";
import { formatCurrency } from "@/lib/utils";
import {
  addToStoredCart,
  getServerWishlistSnapshot,
  readStoredWishlist,
  subscribeStore,
  toggleStoredWishlist,
} from "@/lib/catalog";
import type { Product, ProductVariant } from "@/types/product.types";

const TRUST_HIGHLIGHTS = [
  {
    icon: Truck,
    title: "Express Shipping",
    subtitle: "Free delivery on orders over $75",
  },
  {
    icon: ShieldCheck,
    title: "Verified Sellers",
    subtitle: "Curated & approved independent stores",
  },
  {
    icon: RotateCcw,
    title: "30-Day Returns",
    subtitle: "Simple return & refund protection",
  },
];

const CATEGORY_GRADIENTS = [
  "from-zinc-900 to-indigo-700",
  "from-stone-900 to-amber-700",
  "from-teal-900 to-emerald-700",
  "from-slate-900 to-violet-700",
];

export default function Home() {
  const router = useRouter();
  const { data: session } = useSession();
  const [heroSearch, setHeroSearch] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);

  const wishlistIds = useSyncExternalStore(
    subscribeStore,
    readStoredWishlist,
    getServerWishlistSnapshot
  );

  const fetchHomeData = useCallback(async () => {
    const [categories, productsRes, stores] = await Promise.all([
      getCategories().catch(() => []),
      getProducts({ limit: 8 }).catch(() => null),
      getStores().catch(() => []),
    ]);

    const { products: enrichedProducts } = await enrichProductsWithStores(
      productsRes?.data.products ?? []
    );

    return {
      categories: categories.filter((c) => c.isActive).slice(0, 4),
      products: enrichedProducts,
      stores: stores.filter((s) => s.status === "approved").slice(0, 3),
    };
  }, []);

  const { data, loading } = useAsyncData(fetchHomeData, "home-storefront");

  const categories = data?.categories ?? [];
  const products = data?.products ?? [];
  const stores = data?.stores ?? [];
  const spotlightProduct = products[0];
  const spotlightVariant =
    spotlightProduct?.variants?.find((v) => v.stock > 0) ??
    spotlightProduct?.variants?.[0];

  const handleHeroSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    router.push(
      trimmed ? `/products?search=${encodeURIComponent(trimmed)}` : "/products"
    );
  };

  const handleAdd = async (product: Product, variant: ProductVariant) => {
    addToStoredCart(product, variant);
    setAddedId(product._id);
    if (session?.user && !isAdmin) {
      try {
        await addToRemoteCart({ variantId: variant._id, quantity: 1 });
      } catch {
        // Preserved in local bag and synced at checkout.
      }
    }
    setTimeout(() => {
      setAddedId((curr) => (curr === product._id ? null : curr));
    }, 1200);
  };

  const isSeller = session?.user?.role === "seller";
  const isAdmin = (session?.user?.role as string | undefined) === "admin";

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 bg-gradient-to-b from-white via-white to-[#fafaf9]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-700">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              {session
                ? `Welcome back, ${session.user.name || session.user.email}`
                : "New Season Drop · ShopForYou Marketplace"}
            </div>

            <h1 className="mt-5 text-4xl font-bold tracking-tight text-zinc-950 sm:text-5xl lg:text-6xl">
              Discover crafted goods for{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-amber-600 bg-clip-text text-transparent">
                modern living.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              Explore curated electronics, tailored fashion, home essentials,
              and independent seller storefronts—all backed by seamless checkout
              and buyer protection.
            </p>

            {/* Quick Hero Search */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex max-w-lg items-center gap-2 rounded-full border border-zinc-200 bg-white p-1.5 shadow-sm focus-within:border-zinc-950 transition-colors"
            >
              <Search className="ml-3 h-4 w-4 shrink-0 text-zinc-400" />
              <input
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search headphones, watches, lamps..."
                aria-label="Search marketplace products"
                className="h-10 flex-1 bg-transparent px-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
              >
                Search
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/products"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-zinc-950 px-6 text-sm font-semibold text-white shadow-xs hover:bg-zinc-800 transition-colors"
              >
                Shop Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/stores"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
              >
                Explore Stores
              </Link>
              <Link
                href="/categories"
                className="inline-flex h-11 items-center px-3 text-sm font-semibold text-zinc-600 hover:text-zinc-950"
              >
                All Categories
              </Link>
            </div>
          </div>

          {/* Right Spotlight Showcase */}
          <div className="lg:col-span-5">
            {spotlightProduct && spotlightVariant ? (
              <div className="rounded-3xl border border-zinc-200/80 bg-zinc-950 p-6 text-white shadow-xl">
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-amber-300">
                    Featured Product
                  </span>
                  <span className="inline-flex items-center gap-1 text-zinc-300">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    {(spotlightProduct.averageRating ?? 0).toFixed(1)}
                  </span>
                </div>

                <Link
                  href={`/products/${spotlightProduct._id}`}
                  className="mt-5 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl bg-white/5 ring-1 ring-white/10"
                >
                  {spotlightProduct.images?.[0] ? (
                    <Image
                      src={spotlightProduct.images[0]}
                      alt={spotlightProduct.name}
                      width={500}
                      height={375}
                      unoptimized
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  ) : (
                    <ShoppingBag className="h-16 w-16 text-amber-300" />
                  )}
                </Link>

                <div className="mt-5 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                      {spotlightProduct.brand || "Curated Drop"}
                    </p>
                    <Link
                      href={`/products/${spotlightProduct._id}`}
                      className="mt-1 block truncate text-lg font-bold text-white hover:text-amber-300"
                    >
                      {spotlightProduct.name}
                    </Link>
                    {spotlightProduct.store && (
                      <Link
                        href={`/stores/${spotlightProduct.store.slug}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:underline"
                      >
                        <StoreIcon className="h-3.5 w-3.5" />
                        Sold by {spotlightProduct.store.name}
                      </Link>
                    )}
                  </div>
                  <div className="shrink-0 text-right">
                    {spotlightVariant.discountPrice !== undefined &&
                      spotlightVariant.discountPrice < spotlightVariant.price && (
                        <p className="text-xs text-zinc-400 line-through">
                          ${spotlightVariant.price.toFixed(2)}
                        </p>
                      )}
                    <p className="text-2xl font-bold text-white">
                      $
                      {(
                        spotlightVariant.discountPrice ?? spotlightVariant.price
                      ).toFixed(2)}
                    </p>
                  </div>
                </div>

                {isAdmin ? (
                  <Link
                    href={`/products/${spotlightProduct._id}`}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-zinc-950 hover:bg-amber-300 transition-colors"
                  >
                    Inspect Featured Product
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled={spotlightVariant.stock <= 0}
                    onClick={() => handleAdd(spotlightProduct, spotlightVariant)}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-50 transition-colors"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {addedId === spotlightProduct._id
                      ? "Added to Bag"
                      : "Add Featured Item to Bag"}
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-3xl bg-zinc-950 p-7 text-white shadow-xl space-y-6">
                <div className="flex items-center justify-between text-xs text-zinc-400">
                  <span className="rounded-full bg-white/10 px-3 py-1 font-medium text-amber-300">
                    Curated Marketplace
                  </span>
                  <span>Multi-Vendor · Verified</span>
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  <Link
                    href="/products"
                    className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                  >
                    <ShoppingBag className="h-6 w-6 text-amber-300" />
                    <p className="mt-3 text-sm font-semibold">All Products</p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Filter by price &amp; brand
                    </p>
                  </Link>
                  <Link
                    href="/categories"
                    className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                  >
                    <FolderTree className="h-6 w-6 text-indigo-300" />
                    <p className="mt-3 text-sm font-semibold">Categories</p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Shop by department
                    </p>
                  </Link>
                  <Link
                    href="/stores"
                    className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                  >
                    <StoreIcon className="h-6 w-6 text-emerald-300" />
                    <p className="mt-3 text-sm font-semibold">Seller Stores</p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      Independent brands
                    </p>
                  </Link>
                  {isAdmin ? (
                    <Link
                      href="/admin/dashboard"
                      className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                    >
                      <ShieldCheck className="h-6 w-6 text-emerald-300" />
                      <p className="mt-3 text-sm font-semibold">Admin Console</p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Manage platform operations
                      </p>
                    </Link>
                  ) : (
                    <Link
                      href="/orders"
                      className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10 transition-colors"
                    >
                      <Star className="h-6 w-6 text-rose-300" />
                      <p className="mt-3 text-sm font-semibold">My Orders</p>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        Track live deliveries
                      </p>
                    </Link>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Trust Bar */}
        <div className="border-t border-zinc-200/70 bg-white/80">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
            {TRUST_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-900">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-zinc-950">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-500">{item.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Departments
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-indigo-600"
          >
            All categories
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "Electronics", desc: "Audio, tech & workspace gear" },
              { name: "Fashion", desc: "Tailored layers & eyewear" },
              { name: "Home & Living", desc: "Lighting & studio essentials" },
              { name: "Accessories", desc: "Bags, watches & everyday carry" },
            ].map((fallback, idx) => (
              <Link
                key={fallback.name}
                href="/products"
                className={`group flex flex-col justify-between rounded-2xl bg-gradient-to-br ${
                  CATEGORY_GRADIENTS[idx % CATEGORY_GRADIENTS.length]
                } p-6 text-white shadow-xs transition-transform hover:-translate-y-0.5`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-white/75">
                    Department
                  </span>
                  <ArrowRight className="h-4 w-4 text-white/80 transition-transform group-hover:translate-x-1" />
                </div>
                <div className="mt-8">
                  <h3 className="text-lg font-bold">{fallback.name}</h3>
                  <p className="mt-1 text-xs text-white/80">{fallback.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat, idx) => (
              <Link
                key={cat._id}
                href={`/products?categoryId=${cat._id}`}
                className={`group relative overflow-hidden rounded-2xl bg-gradient-to-br ${
                  CATEGORY_GRADIENTS[idx % CATEGORY_GRADIENTS.length]
                } p-6 text-white shadow-xs transition-transform hover:-translate-y-0.5`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-white/75">
                    /{cat.slug}
                  </span>
                  <ArrowRight className="h-4 w-4 text-white/80 transition-transform group-hover:translate-x-1" />
                </div>
                <div className="mt-8">
                  <h3 className="truncate text-lg font-bold">{cat.name}</h3>
                  <p className="mt-1 truncate text-xs text-white/80">
                    {cat.description || `Explore ${cat.name}`}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
              Featured Drop
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              Latest Products
            </h2>
          </div>
          <Link
            href="/products"
            className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-indigo-600"
          >
            View all products
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-zinc-200 bg-white"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="mt-7 flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center">
            <ShoppingBag className="h-8 w-8 text-zinc-400" />
            <h3 className="mt-3 text-base font-semibold text-zinc-950">
              No products loaded from backend yet
            </h3>
            <p className="mt-1 max-w-md text-xs text-zinc-500">
              Once your backend server on{" "}
              <code className="font-mono">NEXT_PUBLIC_API_URL</code> has active
              listings, featured products will appear here automatically.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
            >
              Open Products Catalog
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => {
              const variants = product.variants ?? [];
              const variant =
                variants.find((v) => v.stock > 0) ?? variants[0];
              const price = variant?.discountPrice ?? variant?.price;
              const hasDiscount =
                variant?.discountPrice !== undefined &&
                variant.discountPrice < variant.price;
              const isWishlisted = wishlistIds.includes(product._id);
              const isAdded = addedId === product._id;

              return (
                <article
                  key={product._id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-100">
                    <Link
                      href={`/products/${product._id}`}
                      className="flex h-full w-full items-center justify-center"
                    >
                      {product.images?.[0] ? (
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          width={400}
                          height={300}
                          unoptimized
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <ShoppingBag className="h-10 w-10 text-zinc-300" />
                      )}
                    </Link>

                    {hasDiscount && variant && (
                      <span className="absolute left-3 top-3 rounded-full bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
                        -
                        {Math.round(
                          ((variant.price - variant.discountPrice!) /
                            variant.price) *
                            100
                        )}
                        %
                      </span>
                    )}

                    {!isAdmin && (
                      <button
                        type="button"
                        onClick={() => toggleStoredWishlist(product._id)}
                        aria-label={`Toggle wishlist for ${product.name}`}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-xs"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isWishlisted ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between text-xs text-zinc-500">
                      <span className="truncate font-medium uppercase">
                        {product.brand || "Featured"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-zinc-800">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {(product.averageRating ?? 0).toFixed(1)}
                      </span>
                    </div>

                    <Link
                      href={`/products/${product._id}`}
                      className="mt-1.5 font-semibold text-zinc-950 hover:text-indigo-600 line-clamp-1"
                    >
                      {product.name}
                    </Link>

                    {product.store && (
                      <Link
                        href={`/stores/${product.store.slug}`}
                        className="mt-2 inline-flex max-w-full items-center gap-1.5 self-start rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 hover:border-indigo-200 hover:bg-indigo-50/60 hover:text-indigo-700"
                      >
                        <StoreIcon className="h-3 w-3 shrink-0 text-amber-600" />
                        <span className="truncate">{product.store.name}</span>
                      </Link>
                    )}

                    <div className="mt-auto border-t border-zinc-100 pt-3">
                      <div className="flex flex-wrap items-baseline gap-2">
                        {price !== undefined ? (
                          <>
                            <span className="text-lg font-bold text-zinc-950">
                              {formatCurrency(price)}
                            </span>
                            {hasDiscount && variant && (
                              <span className="text-xs text-zinc-400 line-through">
                                {formatCurrency(variant.price)}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-xs text-zinc-400">N/A</span>
                        )}
                      </div>

                      <div className="mt-2.5">
                        {isAdmin ? (
                          <Link
                            href={`/products/${product._id}`}
                            className="inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                          >
                            View Details
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            disabled={!variant || variant.stock <= 0}
                            onClick={() => variant && handleAdd(product, variant)}
                            className={`inline-flex h-9 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 text-xs font-semibold text-white transition-colors disabled:opacity-50 ${
                              isAdded
                                ? "bg-emerald-600"
                                : "bg-zinc-950 hover:bg-zinc-800"
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Added
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="h-3.5 w-3.5 text-amber-400" />
                                Add to Cart
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Stores */}
      {stores.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-amber-700">
                Independent Brands
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                Featured Stores
              </h2>
            </div>
            <Link
              href="/stores"
              className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-700 hover:text-indigo-600"
            >
              All stores
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {stores.map((store) => (
              <Link
                key={store._id}
                href={`/stores/${store.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-950 text-amber-400">
                  {store.logo ? (
                    <Image
                      src={store.logo}
                      alt={store.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <StoreIcon className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-bold text-zinc-950 group-hover:text-indigo-600">
                    {store.name}
                  </h3>
                  <p className="truncate text-xs text-zinc-500">
                    {store.description || `@${store.slug}`}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400 group-hover:translate-x-1 transition-transform" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Role-Aware Membership / Platform CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        {isAdmin ? (
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-zinc-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Administrator Mode
              </span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight">
                Manage stores, catalog moderation &amp; platform health
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-300">
                Review pending seller storefronts and products, oversee payouts,
                and handle platform operations from your Admin Console.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/admin/dashboard"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-zinc-950 hover:bg-emerald-300 transition-colors"
              >
                Open Admin Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/admin/products"
                className="inline-flex h-10 items-center gap-2 rounded-full border border-white/20 px-5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Review Products
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-3xl bg-zinc-950 p-8 text-white sm:p-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                  ShopForYou Membership
                </span>
                <h2 className="mt-2 text-2xl font-bold tracking-tight">
                  {session
                    ? `Your account is ready, ${session.user.name || "member"}`
                    : "Save favorites & track every order"}
                </h2>
                <p className="mt-2 text-sm text-zinc-300">
                  Manage saved addresses, apply promo coupons, and track real-time
                  shipments from your customer account.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href={session ? "/account" : "/sign-up"}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-zinc-950 hover:bg-amber-300 transition-colors"
                >
                  {session ? "Go to My Account" : "Create Customer Account"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-3xl border border-zinc-200/80 bg-white p-8 shadow-xs sm:p-10">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                  Sell on ShopForYou
                </span>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
                  {isSeller
                    ? "Manage your storefront & orders"
                    : "Launch your independent store"}
                </h2>
                <p className="mt-2 text-sm text-zinc-600">
                  Publish products, fulfill shipments, and track commissions in a
                  dedicated Seller Hub built for growing brands.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href={isSeller ? "/seller/dashboard" : "/sign-up"}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                >
                  {isSeller ? "Open Seller Hub" : "Become a Seller"}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
