"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  PackagePlus,
  Store as StoreIcon,
} from "lucide-react";
import { getCategories } from "@/services/category.service";
import {
  createProduct,
  createProductVariant,
  submitProductForReview,
} from "@/services/product.service";
import { getMyStore } from "@/services/store.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import EmptyStateCard from "@/components/shared/EmptyStateCard";

export default function CreateSellerProductPage() {
  const router = useRouter();
  const toast = useToast();

  const fetchCreateContext = useCallback(async () => {
    const [store, categories] = await Promise.all([
      getMyStore().catch(() => null),
      getCategories().catch(() => []),
    ]);
    return {
      store,
      categories: categories.filter((c) => c.isActive),
    };
  }, []);

  const { data, loading, refetch } = useAsyncData(
    fetchCreateContext,
    "seller-create-product-context"
  );

  const store = data?.store ?? null;
  const activeCategories = data?.categories ?? [];

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [brand, setBrand] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [discountPrice, setDiscountPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [submitNow, setSubmitNow] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const resolvedCategoryId = categoryId || activeCategories[0]?._id || "";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!store || store.status !== "approved") {
      setError("Your store must be approved by an admin before creating products.");
      return;
    }

    if (!resolvedCategoryId) {
      setError("Please select a category.");
      return;
    }

    setSaving(true);
    try {
      const product = await createProduct({
        name: name.trim(),
        description: description.trim(),
        categoryId: resolvedCategoryId,
        images: imageUrl.trim() ? [imageUrl.trim()] : [],
        ...(brand.trim() ? { brand: brand.trim() } : {}),
      });

      if (sku.trim() && price) {
        await createProductVariant({
          productId: product._id,
          sku: sku.trim(),
          attributes: {},
          price: Number(price),
          ...(discountPrice ? { discountPrice: Number(discountPrice) } : {}),
          stock: Number(stock) || 0,
        });
      }

      if (submitNow) {
        await submitProductForReview(product._id);
      }

      setSuccess("Product created successfully.");
      toast.success(
        submitNow ? "Product created & submitted for review" : "Product created"
      );
      router.push("/seller/products");
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not create product.";
      setError(msg);
      toast.error("Product creation failed", msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-16 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        <div className="h-96 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/seller/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>

        <EmptyStateCard
          icon={<StoreIcon className="h-5 w-5 text-amber-600" />}
          title="Create your store profile first"
          description="Before listing products, you must create your seller store profile and apply for administrator approval."
          onRetry={refetch}
          actionHref="/seller/store"
          actionLabel="Create Store & Apply"
        />
      </div>
    );
  }

  if (store.status !== "approved") {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <Link
          href="/seller/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>

        <EmptyStateCard
          icon={<Clock className="h-5 w-5 text-amber-600" />}
          title={
            store.status === "pending"
              ? "Waiting for admin store approval"
              : `Store application is ${store.status}`
          }
          description={
            store.status === "pending"
              ? `Your store "${store.name}" has been submitted for administrator review. Product creation will unlock once approved.`
              : store.rejectionReason ||
                `Your store "${store.name}" is currently ${store.status}. Update your store profile or contact an administrator.`
          }
          onRetry={refetch}
          actionHref="/seller/store"
          actionLabel="View Store Profile"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/seller/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Products
        </Link>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
          Create Product
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Create a new product and initial SKU variant for{" "}
          <span className="font-semibold text-zinc-800">{store.name}</span>.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs"
      >
        {success && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {success}
          </div>
        )}
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="product-name"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Product name
            </label>
            <input
              id="product-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Studio Wireless ANC Headphones"
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="product-category"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Category
            </label>
            <select
              id="product-category"
              required
              value={resolvedCategoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            >
              {activeCategories.length === 0 ? (
                <option value="">No active categories found</option>
              ) : (
                activeCategories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="product-brand"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Brand (optional)
            </label>
            <input
              id="product-brand"
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="ShopForYou Studio"
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="product-image"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Primary image URL
            </label>
            <input
              id="product-image"
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="product-description"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Description
            </label>
            <textarea
              id="product-description"
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe materials, dimensions, and key features..."
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="variant-sku"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Initial Variant SKU
            </label>
            <input
              id="variant-sku"
              type="text"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              placeholder="SFY-1001"
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="variant-stock"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Stock quantity
            </label>
            <input
              id="variant-stock"
              type="number"
              min="0"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="variant-price"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Price ($)
            </label>
            <input
              id="variant-price"
              type="number"
              min="0"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="99.00"
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="variant-discount"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Discount price (optional)
            </label>
            <input
              id="variant-discount"
              type="number"
              min="0"
              step="0.01"
              value={discountPrice}
              onChange={(e) => setDiscountPrice(e.target.value)}
              placeholder="79.00"
              className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            checked={submitNow}
            onChange={(e) => setSubmitNow(e.target.checked)}
            className="h-4 w-4 rounded border-zinc-300"
          />
          Submit immediately for admin review
        </label>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-zinc-100 pt-5">
          <Link
            href="/seller/products"
            className="inline-flex h-10 items-center rounded-xl border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <PackagePlus className="h-4 w-4 text-amber-400" />
            )}
            {saving ? "Creating..." : "Create Product"}
          </button>
        </div>
      </form>
    </div>
  );
}
