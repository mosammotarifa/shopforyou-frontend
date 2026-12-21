"use client";

import React, {
  Suspense,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderTree,
  Heart,
  Package,
  RotateCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Star,
  Store as StoreIcon,
  Tag,
  X,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { useToast } from "@/hooks/useToast";
import { formatCurrency } from "@/lib/utils";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import { getCategories } from "@/services/category.service";
import { addToCart as addToRemoteCart } from "@/services/cart.service";
import {
  enrichProductsWithStores,
  getProducts,
} from "@/services/product.service";
import { getStores } from "@/services/store.service";
import { addToWishlist, removeFromWishlist } from "@/services/wishlist.service";
import type { Category } from "@/types/category.types";
import type {
  Product,
  ProductFilters,
  ProductStoreSummary,
  ProductVariant,
} from "@/types/product.types";
import {
  addToStoredCart,
  getServerWishlistSnapshot,
  readStoredWishlist,
  subscribeStore,
  toggleStoredWishlist,
} from "@/lib/catalog";

const ITEMS_PER_PAGE = 9;
const MAX_SLIDER_PRICE = 100000;
const PRICE_STEP = 500;

const SORT_OPTIONS = [
  { label: "Sort: Featured", value: "" },
  { label: "Newest First", value: "-createdAt" },
  { label: "Price: Low to High", value: "price" },
  { label: "Price: High to Low", value: "-price" },
  { label: "Top Rated", value: "-averageRating" },
] as const;

function getPrimaryVariant(product: Product): ProductVariant | undefined {
  const variants = product.variants ?? [];
  return variants.find((variant) => variant.stock > 0) ?? variants[0];
}

function ProductsListingContent() {
  const { data: session } = useSession();
  const toast = useToast();
  const isAdmin = (session?.user?.role as string | undefined) === "admin";
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("categoryId") ?? "";
  const storeId = searchParams.get("storeId") ?? "";
  const urlSearch = searchParams.get("search") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(urlSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);
  const [brandInput, setBrandInput] = useState("");
  const [debouncedBrand, setDebouncedBrand] = useState("");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [sort, setSort] = useState<string>("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState<boolean>(true);
  const [stores, setStores] = useState<ProductStoreSummary[]>([]);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const [productState, setProductState] = useState<{
    products: Product[];
    total: number;
    totalPages: number;
    error: string | null;
    resolvedKey: string;
  }>({
    products: [],
    total: 0,
    totalPages: 1,
    error: null,
    resolvedKey: "",
  });

  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const wishlistIds = useSyncExternalStore(
    subscribeStore,
    readStoredWishlist,
    getServerWishlistSnapshot
  );

  // Debounce search & brand inputs
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setDebouncedBrand(brandInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, brandInput]);

  // Fetch categories and seller stores once
  useEffect(() => {
    let cancelled = false;
    Promise.all([
      getCategories().catch(() => []),
      getStores().catch(() => []),
    ]).then(([categoryList, storeList]) => {
      if (!cancelled) {
        setCategories(categoryList.filter((cat) => cat.isActive));
        setStores(
          storeList.map((s) => ({
            _id: s._id,
            name: s.name,
            slug: s.slug,
            logo: s.logo,
            description: s.description,
          }))
        );
        setCategoriesLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const filters: ProductFilters = useMemo(() => {
    const parsedMin = minPrice !== "" ? Number(minPrice) : undefined;
    const parsedMax = maxPrice !== "" ? Number(maxPrice) : undefined;
    return {
      search: debouncedSearch || undefined,
      brand: debouncedBrand || undefined,
      categoryId: categoryId || undefined,
      storeId: storeId || undefined,
      minPrice:
        parsedMin !== undefined && !Number.isNaN(parsedMin)
          ? parsedMin
          : undefined,
      maxPrice:
        parsedMax !== undefined && !Number.isNaN(parsedMax)
          ? parsedMax
          : undefined,
      sort: sort || undefined,
      page: storeId ? 1 : page,
      limit: storeId ? 100 : ITEMS_PER_PAGE,
    };
  }, [
    debouncedSearch,
    debouncedBrand,
    categoryId,
    storeId,
    minPrice,
    maxPrice,
    sort,
    page,
  ]);

  const requestKey = `${JSON.stringify(filters)}:${storeId}:${page}:${reloadToken}`;

  useEffect(() => {
    let cancelled = false;
    getProducts(filters)
      .then(async (response) => {
        const { products: enrichedProducts, stores: resolvedStores } =
          await enrichProductsWithStores(response.data.products);
        const filteredByStore = storeId
          ? enrichedProducts.filter((p) => p.storeId === storeId)
          : enrichedProducts;
        const nextTotal = storeId
          ? filteredByStore.length
          : response.data.total;
        const nextTotalPages = storeId
          ? Math.max(1, Math.ceil(filteredByStore.length / ITEMS_PER_PAGE))
          : Math.max(1, response.data.totalPages || 1);
        const visibleProducts = storeId
          ? filteredByStore.slice(
              (page - 1) * ITEMS_PER_PAGE,
              page * ITEMS_PER_PAGE
            )
          : enrichedProducts;

        if (!cancelled) {
          if (resolvedStores.length > 0) {
            setStores((prev) => {
              const merged = new Map(prev.map((s) => [s._id, s]));
              resolvedStores.forEach((s) => merged.set(s._id, s));
              return Array.from(merged.values());
            });
          }
          setProductState({
            products: visibleProducts,
            total: nextTotal,
            totalPages: nextTotalPages,
            error: null,
            resolvedKey: requestKey,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setProductState({
            products: [],
            total: 0,
            totalPages: 1,
            error:
              err instanceof Error
                ? err.message
                : "Unable to load products right now.",
            resolvedKey: requestKey,
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filters, page, requestKey, storeId]);

  const loading = productState.resolvedKey !== requestKey;
  const { products, total, totalPages, error } = productState;

  const updateUrlParams = (updates: {
    categoryId?: string | null;
    storeId?: string | null;
    search?: string | null;
    page?: number | null;
  }) => {
    const next = new URLSearchParams(searchParams.toString());

    if (updates.categoryId !== undefined) {
      if (updates.categoryId) {
        next.set("categoryId", updates.categoryId);
      } else {
        next.delete("categoryId");
      }
    }

    if (updates.storeId !== undefined) {
      if (updates.storeId) {
        next.set("storeId", updates.storeId);
      } else {
        next.delete("storeId");
      }
    }

    if (updates.search !== undefined) {
      if (updates.search) {
        next.set("search", updates.search);
      } else {
        next.delete("search");
      }
    }

    if (updates.page !== undefined) {
      if (updates.page && updates.page > 1) {
        next.set("page", String(updates.page));
      } else {
        next.delete("page");
      }
    }

    const query = next.toString();
    router.replace(query ? `/products?${query}` : "/products", { scroll: false });
  };

  const setCategoryId = (nextCategoryId: string) => {
    updateUrlParams({ categoryId: nextCategoryId || null, page: 1 });
  };

  const setStoreId = (nextStoreId: string) => {
    updateUrlParams({ storeId: nextStoreId || null, page: 1 });
  };

  const setPage = (nextPage: number | ((prev: number) => number)) => {
    const resolved =
      typeof nextPage === "function" ? nextPage(page) : nextPage;
    updateUrlParams({ page: Math.max(1, resolved) });
  };

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((cat) => map.set(cat._id, cat.name));
    return map;
  }, [categories]);

  const storeMap = useMemo(() => {
    const map = new Map<string, ProductStoreSummary>();
    stores.forEach((s) => map.set(s._id, s));
    return map;
  }, [stores]);

  const activeCategory = useMemo(
    () => categories.find((cat) => cat._id === categoryId) ?? null,
    [categories, categoryId]
  );

  const activeStore = useMemo(
    () => stores.find((s) => s._id === storeId) ?? null,
    [stores, storeId]
  );

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setBrandInput("");
    setDebouncedBrand("");
    setMinPrice("");
    setMaxPrice("");
    setSort("");
    router.replace("/products", { scroll: false });
  };

  const handleAddToCart = async (product: Product, variant: ProductVariant) => {
    addToStoredCart(product, variant);
    setRecentlyAddedId(product._id);
    if (session?.user && !isAdmin) {
      try {
        await addToRemoteCart({ variantId: variant._id, quantity: 1 });
      } catch {
        // Guest/local bag still preserves the item and syncs on checkout.
      }
    }
    toast.success("Added to cart", product.name);
    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product._id ? null : curr));
    }, 1200);
  };

  const handleWishlistToggle = async (product: Product, wasWishlisted: boolean) => {
    toggleStoredWishlist(product._id);
    if (session?.user && !isAdmin) {
      try {
        if (wasWishlisted) {
          await removeFromWishlist(product._id);
        } else {
          await addToWishlist(product._id);
        }
      } catch {
        // Local wishlist remains updated cleanly even if remote sync fails.
      }
    }
    toast.success(
      wasWishlisted ? "Removed from wishlist" : "Saved to wishlist",
      product.name
    );
  };

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    brandInput.trim() !== "" ||
    categoryId !== "" ||
    storeId !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "";

  const startCount = total <= 0 ? 0 : (page - 1) * ITEMS_PER_PAGE + 1;
  const endCount = total <= 0 ? 0 : Math.min(page * ITEMS_PER_PAGE, total);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      {/* 1. Page Heading */}
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-indigo-600">
            <Link href="/products" className="hover:text-indigo-500">
              ShopForYou Catalog
            </Link>
            {activeCategory && (
              <>
                <span className="text-zinc-300">/</span>
                <span className="text-zinc-600">{activeCategory.name}</span>
              </>
            )}
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            {activeCategory ? activeCategory.name : "All Products"}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500">
            {loading ? (
              "Loading products..."
            ) : total === 0 ? (
              activeCategory
                ? `0 products currently available in ${activeCategory.name}`
                : "Showing 0 products"
            ) : (
              <>
                Showing{" "}
                <span className="font-semibold text-zinc-900">
                  {startCount}–{endCount}
                </span>{" "}
                of <span className="font-semibold text-zinc-900">{total}</span>{" "}
                products
              </>
            )}
          </p>
        </div>

        {/* 2. Search Input & 5. Sorting Dropdown */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (page !== 1) setPage(1);
              }}
              placeholder="Search products..."
              aria-label="Search products"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-8 text-sm text-zinc-900 shadow-xs placeholder:text-zinc-400 focus:border-zinc-950 focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  updateUrlParams({ search: null, page: 1 });
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="inline-flex h-10 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 shadow-xs focus-within:border-zinc-950">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-zinc-400" />
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                if (page !== 1) setPage(1);
              }}
              className="h-full bg-transparent text-sm font-medium text-zinc-800 focus:outline-none"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen((open) => !open)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-800 shadow-xs hover:bg-zinc-50 lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>
      </div>

      {/* Filters + Product Grid */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } space-y-6 lg:sticky lg:top-24 lg:col-span-3 lg:block`}
        >
          <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h2 className="text-sm font-semibold text-zinc-950">Filters</h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
              )}
            </div>

            {/* 3. Category Filter */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Category
              </h3>
              <div className="mt-3 max-h-72 space-y-1 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                    categoryId === ""
                      ? "bg-zinc-950 text-white"
                      : "text-zinc-700 hover:bg-zinc-100"
                  }`}
                >
                  <span>All Categories</span>
                </button>

                {categoriesLoading ? (
                  <div className="space-y-2 pt-1">
                    {[1, 2, 3, 4].map((idx) => (
                      <div
                        key={idx}
                        className="h-9 w-full animate-pulse rounded-xl bg-zinc-100"
                      />
                    ))}
                  </div>
                ) : (
                  categories.map((cat) => {
                    const active = categoryId === cat._id;
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => setCategoryId(cat._id)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                          active
                            ? "bg-zinc-950 text-white"
                            : "text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        <span className="truncate">{cat.name}</span>
                        {active && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Seller / Store Filter */}
            {stores.length > 0 && (
              <div className="border-t border-zinc-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Seller Store
                </h3>
                <div className="mt-3 max-h-48 space-y-1 overflow-y-auto pr-1">
                  <button
                    type="button"
                    onClick={() => setStoreId("")}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                      storeId === ""
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    <span>All Sellers</span>
                  </button>
                  {stores.map((store) => {
                    const active = storeId === store._id;
                    return (
                      <button
                        key={store._id}
                        type="button"
                        onClick={() => setStoreId(store._id)}
                        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                          active
                            ? "bg-zinc-950 text-white"
                            : "text-zinc-700 hover:bg-zinc-100"
                        }`}
                      >
                        <span className="truncate">{store.name}</span>
                        {active && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Brand Filter */}
            <div className="border-t border-zinc-100 pt-5">
              <label
                htmlFor="filter-brand"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-500"
              >
                Brand
              </label>
              <div className="relative mt-2.5">
                <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  id="filter-brand"
                  type="text"
                  value={brandInput}
                  onChange={(e) => {
                    setBrandInput(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filter by brand..."
                  className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-8 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* 4. Price Range Filter */}
            <div className="border-t border-zinc-100 pt-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Price Range
                </h3>
                <span className="text-xs font-semibold text-zinc-900">
                  ${(Number(minPrice) || 0).toLocaleString("en-US")} –{" "}
                  {maxPrice
                    ? `$${Number(maxPrice).toLocaleString("en-US")}`
                    : "Any"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="min-price"
                    className="block text-[11px] font-medium text-zinc-500"
                  >
                    Min ($)
                  </label>
                  <input
                    id="min-price"
                    type="number"
                    min={0}
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="0"
                    className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="max-price"
                    className="block text-[11px] font-medium text-zinc-500"
                  >
                    Max ($)
                  </label>
                  <input
                    id="max-price"
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Any"
                    className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={MAX_SLIDER_PRICE}
                step={PRICE_STEP}
                value={maxPrice ? Math.min(Number(maxPrice), MAX_SLIDER_PRICE) : MAX_SLIDER_PRICE}
                aria-label="Maximum price slider"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setMaxPrice(val >= MAX_SLIDER_PRICE ? "" : String(val));
                  setPage(1);
                }}
                className="mt-3 w-full accent-zinc-950 cursor-pointer"
              />

              <div className="mt-3 flex flex-wrap gap-1.5">
                {[
                  { label: "Any", min: "", max: "" },
                  { label: "Under $1k", min: "", max: "1000" },
                  { label: "$1k–$10k", min: "1000", max: "10000" },
                  { label: "$10k+", min: "10000", max: "" },
                ].map((preset) => {
                  const isActive =
                    minPrice === preset.min && maxPrice === preset.max;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setMinPrice(preset.min);
                        setMaxPrice(preset.max);
                        setPage(1);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        isActive
                          ? "bg-zinc-950 text-white"
                          : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* 6. Product Grid & 9. Pagination */}
        <section className="space-y-6 lg:col-span-9">
          {activeCategory && (
            <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-950 text-amber-400">
                  {activeCategory.image ? (
                    <Image
                      src={activeCategory.image}
                      alt={activeCategory.name}
                      width={56}
                      height={56}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FolderTree className="h-6 w-6" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600">
                    Department Filter
                  </p>
                  <h2 className="truncate text-base font-bold text-zinc-950">
                    {activeCategory.name}
                  </h2>
                  {activeCategory.description && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-zinc-500">
                      {activeCategory.description}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCategoryId("")}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 self-start rounded-full border border-zinc-200 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-100 sm:self-center"
              >
                All Categories
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              {categoryId && (
                <button
                  type="button"
                  onClick={() => setCategoryId("")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Category: {activeCategory?.name ?? categoryId}
                  <X className="h-3 w-3 text-zinc-400" />
                </button>
              )}
              {storeId && (
                <button
                  type="button"
                  onClick={() => setStoreId("")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Seller: {activeStore?.name ?? storeId}
                  <X className="h-3 w-3 text-zinc-400" />
                </button>
              )}
              {debouncedSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                    updateUrlParams({ search: null, page: 1 });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Search: {debouncedSearch}
                  <X className="h-3 w-3 text-zinc-400" />
                </button>
              )}
              {debouncedBrand && (
                <button
                  type="button"
                  onClick={() => {
                    setBrandInput("");
                    setDebouncedBrand("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Brand: {debouncedBrand}
                  <X className="h-3 w-3 text-zinc-400" />
                </button>
              )}
              {(minPrice || maxPrice) && (
                <button
                  type="button"
                  onClick={() => {
                    setMinPrice("");
                    setMaxPrice("");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Price: ${minPrice || 0} – {maxPrice ? `$${maxPrice}` : "Any"}
                  <X className="h-3 w-3 text-zinc-400" />
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <div
                  key={i}
                  className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white p-4 space-y-4"
                >
                  <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-zinc-100" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-100" />
                  <div className="h-3 w-full animate-pulse rounded bg-zinc-100" />
                  <div className="flex items-center justify-between pt-2">
                    <div className="h-6 w-16 animate-pulse rounded bg-zinc-100" />
                    <div className="h-9 w-28 animate-pulse rounded-full bg-zinc-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <EmptyStateCard
              icon={<Package className="h-5 w-5 text-indigo-600" />}
              title="No products available right now"
              description="Our product catalog will appear here once items are published. Try refreshing in a moment."
              onRetry={() => setReloadToken((t) => t + 1)}
              actionHref="/categories"
              actionLabel="View Categories"
              rounded="3xl"
            />
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-300 bg-white px-6 py-20 text-center shadow-xs">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                <Package className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-zinc-950">
                {activeCategory
                  ? `No products in ${activeCategory.name} yet`
                  : "No products found"}
              </h2>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-zinc-500">
                {activeCategory
                  ? "No active listings match this department yet. Browse all marketplace products or explore another category."
                  : "Try adjusting your search keywords, brand, category, or price range filters."}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                  >
                    View All Products
                  </button>
                )}
                <Link
                  href="/categories"
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                >
                  Browse Categories
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => {
                  const primaryVariant = getPrimaryVariant(product);
                  const displayPrice =
                    primaryVariant?.discountPrice !== undefined &&
                    primaryVariant.discountPrice < primaryVariant.price
                      ? primaryVariant.discountPrice
                      : primaryVariant?.price;
                  const hasDiscount =
                    primaryVariant !== undefined &&
                    primaryVariant.discountPrice !== undefined &&
                    primaryVariant.discountPrice < primaryVariant.price;
                  const discountPercent = hasDiscount
                    ? Math.round(
                        ((primaryVariant.price - primaryVariant.discountPrice!) /
                          primaryVariant.price) *
                          100
                      )
                    : 0;
                  const variants = product.variants ?? [];
                  const totalStock = variants.reduce(
                    (sum, v) => sum + (v.stock ?? 0),
                    0
                  );
                  const inStock = totalStock > 0;
                  const isWishlisted = wishlistIds.includes(product._id);
                  const isAdded = recentlyAddedId === product._id;
                  const categoryLabel =
                    categoryNameMap.get(product.categoryId) || product.brand;
                  const sellerStore =
                    product.store ??
                    (product.storeId ? storeMap.get(product.storeId) : undefined);

                  return (
                    <article
                      key={product._id}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      {/* 7. Product Image + 8. Wishlist Button */}
                      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-zinc-100 bg-zinc-50">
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
                            <ShoppingBag className="h-12 w-12 text-zinc-300" />
                          )}
                        </Link>

                        {hasDiscount && discountPercent > 0 && (
                          <span className="absolute left-3 top-3 rounded-full bg-zinc-950 px-2.5 py-1 text-[11px] font-semibold text-amber-300 shadow-xs">
                            -{discountPercent}%
                          </span>
                        )}

                        {!inStock && (
                          <span className="absolute left-3 bottom-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-rose-600 shadow-xs">
                            Out of Stock
                          </span>
                        )}

                        {!isAdmin && (
                          <button
                            type="button"
                            onClick={() =>
                              handleWishlistToggle(product, isWishlisted)
                            }
                            aria-label={
                              isWishlisted
                                ? `Remove ${product.name} from wishlist`
                                : `Add ${product.name} to wishlist`
                            }
                            aria-pressed={isWishlisted}
                            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-zinc-700 shadow-xs backdrop-blur-xs hover:bg-white transition-colors"
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                isWishlisted
                                  ? "fill-rose-500 text-rose-500"
                                  : "text-zinc-700"
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {/* 7. Name, Price, Rating, Add to Cart */}
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                          <span className="truncate font-medium uppercase tracking-wider">
                            {categoryLabel || "Product"}
                          </span>
                          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-zinc-800">
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                            {(product.averageRating ?? 0).toFixed(1)}
                            <span className="font-normal text-zinc-400">
                              ({product.reviewCount ?? 0})
                            </span>
                          </span>
                        </div>

                        <Link
                          href={`/products/${product._id}`}
                          className="mt-2 text-base font-semibold text-zinc-950 hover:text-indigo-600 transition-colors line-clamp-1"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-1 min-h-[2.25rem] text-xs leading-relaxed text-zinc-500 line-clamp-2">
                          {product.description}
                        </p>

                        <div className="mt-3">
                          {sellerStore ? (
                            <Link
                              href={`/stores/${sellerStore.slug}`}
                              className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700 transition-colors"
                            >
                              <StoreIcon className="h-3 w-3 shrink-0 text-amber-600" />
                              <span className="truncate">
                                Sold by {sellerStore.name}
                              </span>
                            </Link>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-500">
                              <StoreIcon className="h-3 w-3 shrink-0 text-zinc-400" />
                              Verified Seller
                            </span>
                          )}
                        </div>

                        <div className="mt-auto border-t border-zinc-100 pt-4">
                          <div className="flex items-baseline justify-between gap-2">
                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                              {displayPrice !== undefined ? (
                                <>
                                  <span className="text-lg font-bold tracking-tight text-zinc-950">
                                    {formatCurrency(displayPrice)}
                                  </span>
                                  {hasDiscount && primaryVariant && (
                                    <span className="text-xs text-zinc-400 line-through">
                                      {formatCurrency(primaryVariant.price)}
                                    </span>
                                  )}
                                </>
                              ) : (
                                <span className="text-sm font-medium text-zinc-500">
                                  Unavailable
                                </span>
                              )}
                            </div>

                            <span
                              className={`shrink-0 text-[11px] font-semibold ${
                                inStock ? "text-emerald-700" : "text-rose-600"
                              }`}
                            >
                              {inStock ? `${totalStock} in stock` : "Sold out"}
                            </span>
                          </div>

                          <div className="mt-3 flex items-center gap-2">
                            {isAdmin ? (
                              <Link
                                href={`/products/${product._id}`}
                                className="inline-flex h-10 w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 transition-colors"
                              >
                                View Details
                                <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  disabled={!inStock || !primaryVariant}
                                  onClick={() =>
                                    primaryVariant &&
                                    handleAddToCart(product, primaryVariant)
                                  }
                                  className={`inline-flex h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                                    isAdded
                                      ? "bg-emerald-600 text-white"
                                      : "bg-zinc-950 text-white hover:bg-zinc-800"
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check className="h-3.5 w-3.5 shrink-0" />
                                      Added to Cart
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingBag className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                                      Add to Cart
                                    </>
                                  )}
                                </button>
                                <Link
                                  href={`/products/${product._id}`}
                                  aria-label={`View details for ${product.name}`}
                                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 transition-colors"
                                >
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* 9. Pagination */}
              <nav
                aria-label="Products pagination"
                className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-zinc-200 pt-6 sm:flex-row"
              >
                <p className="text-xs text-zinc-500">
                  Page{" "}
                  <span className="font-semibold text-zinc-900">{page}</span> of{" "}
                  <span className="font-semibold text-zinc-900">
                    {totalPages}
                  </span>
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-45"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>

                  {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (pageNumber) => (
                      <button
                        key={pageNumber}
                        type="button"
                        onClick={() => setPage(pageNumber)}
                        aria-current={pageNumber === page ? "page" : undefined}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold transition-colors ${
                          pageNumber === page
                            ? "bg-zinc-950 text-white"
                            : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex h-9 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50 disabled:pointer-events-none disabled:opacity-45"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </nav>
            </>
          )}
        </section>
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-10 w-52 animate-pulse rounded-lg bg-zinc-200" />
        </main>
      }
    >
      <ProductsListingContent />
    </Suspense>
  );
}
