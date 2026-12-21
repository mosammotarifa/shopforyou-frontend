"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Package,
  Pencil,
  Plus,
  Search,
  Send,
  ShoppingBag,
  Store as StoreIcon,
  Trash2,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import {
  deleteProduct,
  getMyProducts,
  submitProductForReview,
} from "@/services/product.service";
import { getMyStore } from "@/services/store.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function SellerProductsPage() {
  const toast = useToast();
  const confirmDelete = useConfirm<{ id: string; name: string }>();
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchProductsAndStore = useCallback(async () => {
    const store = await getMyStore().catch(() => null);
    if (!store) {
      return { store: null, products: [] };
    }
    const products = await getMyProducts();
    return { store, products };
  }, []);
  const { data: bundle, error, loading, refetch } = useAsyncData(
    fetchProductsAndStore,
    "seller-my-products"
  );

  const store = bundle?.store ?? null;
  const isStoreApproved = store?.status === "approved";

  const productList = Array.isArray(bundle?.products) ? bundle.products : [];
  const filtered = productList.filter((p) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.brand?.toLowerCase().includes(q) ?? false)
    );
  });

  const handleSubmitReview = async (productId: string) => {
    setNotice(null);
    setActionError(null);
    setBusyId(productId);
    try {
      await submitProductForReview(productId);
      setNotice("Product submitted for admin review.");
      toast.success("Product submitted for review");
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not submit for review.";
      setActionError(msg);
      toast.error("Submit failed", msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    const target = confirmDelete.target;
    if (!target) return;
    setNotice(null);
    setActionError(null);
    setBusyId(target.id);
    try {
      await deleteProduct(target.id);
      setNotice("Product deleted.");
      toast.success("Product deleted", target.name);
      confirmDelete.closeConfirm();
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not delete product.";
      setActionError(msg);
      toast.error("Delete failed", msg);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
            My Products
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Create, submit for approval, and manage inventory for your store.
          </p>
        </div>

        {isStoreApproved ? (
          <Link
            href="/seller/products/create"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <Plus className="h-4 w-4 text-amber-400" />
            Add Product
          </Link>
        ) : (
          <Link
            href="/seller/store"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 text-xs font-semibold text-white hover:bg-amber-500 transition-colors"
          >
            <StoreIcon className="h-4 w-4" />
            {store ? "Check Store Approval" : "Create Store & Apply"}
          </Link>
        )}
      </div>

      {!loading && !isStoreApproved && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">
              {!store
                ? "Store profile required before adding products"
                : `Store status: ${store.status}`}
            </p>
            <p className="mt-0.5 text-amber-800">
              {!store
                ? "Complete your seller store profile and submit it for admin approval to unlock product creation."
                : store.status === "pending"
                  ? "Your store is awaiting admin approval. Product creation unlocks once approved."
                  : store.rejectionReason ||
                    "Please update your store profile before adding new products."}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or brand..."
            aria-label="Search products"
            className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-2xl border border-zinc-200 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <EmptyStateCard
          icon={<Package className="h-5 w-5 text-amber-600" />}
          title="No seller products loaded yet"
          description="Create your store and add your first product listing to see and manage your catalog here."
          onRetry={refetch}
          actionHref="/seller/products/create"
          actionLabel="Add Product"
          compact
        />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <Package className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-semibold text-zinc-950">
            No products found
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-zinc-500">
            {isStoreApproved
              ? "Add your first product listing to start selling on ShopForYou."
              : "Complete your store profile and wait for admin approval before adding products."}
          </p>
          <Link
            href={isStoreApproved ? "/seller/products/create" : "/seller/store"}
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            {isStoreApproved ? (
              <>
                <Plus className="h-4 w-4 text-amber-400" />
                Create First Product
              </>
            ) : (
              <>
                <StoreIcon className="h-4 w-4 text-amber-400" />
                {store ? "View Store Approval" : "Create Store & Apply"}
              </>
            )}
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-5 shadow-xs">
          {filtered.map((product) => {
            const variants = Array.isArray(product.variants)
              ? product.variants
              : [];
            const images = Array.isArray(product.images) ? product.images : [];
            const firstVariant = variants[0];
            const totalStock = variants.reduce(
              (sum, v) => sum + (v.stock ?? 0),
              0
            );

            return (
              <li
                key={product._id}
                className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100">
                    {images[0] ? (
                      <Image
                        src={images[0]}
                        alt={product.name}
                        width={48}
                        height={48}
                        unoptimized
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ShoppingBag className="h-5 w-5 text-zinc-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold text-zinc-950">
                        {product.name}
                      </p>
                      {product.status && (
                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                          {product.status.replace(/_/g, " ")}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-500">
                      {variants.length} variant(s) · Stock: {totalStock}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  {firstVariant && (
                    <span className="mr-2 text-sm font-bold text-zinc-950">
                      ${(firstVariant.discountPrice ?? firstVariant.price).toFixed(2)}
                    </span>
                  )}
                  {(!product.status || product.status === "draft") && (
                    <button
                      type="button"
                      disabled={busyId === product._id}
                      onClick={() => handleSubmitReview(product._id)}
                      className="inline-flex h-8 items-center gap-1 rounded-lg bg-amber-600 px-3 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-50"
                    >
                      <Send className="h-3 w-3" />
                      Submit
                    </button>
                  )}
                  <Link
                    href={`/seller/products/${product._id}/edit`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
                  >
                    <Pencil className="h-3 w-3 text-amber-600" />
                    Edit
                  </Link>
                  <Link
                    href={`/products/${product._id}`}
                    className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                  >
                    Preview
                  </Link>
                  <button
                    type="button"
                    disabled={busyId === product._id}
                    onClick={() =>
                      confirmDelete.requestConfirm({
                        id: product._id,
                        name: product.name,
                      })
                    }
                    aria-label={`Delete ${product.name}`}
                    className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={confirmDelete.isOpen}
        title="Delete product?"
        description={`Are you sure you want to delete "${confirmDelete.target?.name ?? ""}"?`}
        confirmLabel="Delete Product"
        busy={Boolean(busyId)}
        onConfirm={handleConfirmDelete}
        onCancel={confirmDelete.closeConfirm}
      />
    </div>
  );
}
