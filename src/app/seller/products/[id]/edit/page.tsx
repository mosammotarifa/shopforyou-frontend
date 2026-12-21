"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Package,
  Plus,
  Save,
  Send,
  Tag,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import { getCategories } from "@/services/category.service";
import {
  createProductVariant,
  getMyProducts,
  submitProductForReview,
  updateProduct,
  updateProductVariant,
} from "@/services/product.service";
import { getMyStore } from "@/services/store.service";
import type { Category } from "@/types/category.types";
import type { Product, ProductVariant } from "@/types/product.types";
import {
  createVariantSchema,
  updateProductSchema,
  updateVariantSchema,
  type CreateVariantFormValues,
  type UpdateProductFormValues,
  type UpdateVariantFormValues,
} from "@/validators";

function ProductDetailsForm({
  product,
  categories,
  onSaved,
}: {
  product: Product;
  categories: Category[];
  onSaved: () => void;
}) {
  const toast = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProductFormValues>({
    resolver: zodResolver(updateProductSchema),
    resetOptions: { keepDirtyValues: true },
    values: {
      name: product.name,
      categoryId: product.categoryId ?? "",
      brand: product.brand ?? "",
      imageUrl: product.images?.[0] ?? "",
      description: product.description ?? "",
    },
  });

  const onSubmit = async (values: UpdateProductFormValues) => {
    setServerError(null);
    setSavedNotice(null);

    try {
      const remainingImages = (product.images ?? []).slice(1);
      const nextImages = values.imageUrl?.trim()
        ? [values.imageUrl.trim(), ...remainingImages]
        : remainingImages;

      await updateProduct(product._id, {
        name: values.name.trim(),
        categoryId: values.categoryId,
        brand: values.brand?.trim() || undefined,
        images: nextImages,
        description: values.description.trim(),
      });

      setSavedNotice("Product details updated.");
      toast.success("Product updated", values.name.trim());
      onSaved();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update product.";
      setServerError(msg);
      toast.error("Update failed", msg);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs"
    >
      <div>
        <h3 className="text-base font-bold text-zinc-950">Product Details</h3>
        <p className="mt-0.5 text-xs text-zinc-500">
          Update listing title, category, media, and product description.
        </p>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {savedNotice}
        </div>
      )}
      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="edit-product-name"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Product name
          </label>
          <input
            id="edit-product-name"
            type="text"
            {...register("name")}
            className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.name && (
            <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-product-category"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Category
          </label>
          <select
            id="edit-product-category"
            {...register("categoryId")}
            className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.categoryId.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="edit-product-brand"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Brand (optional)
          </label>
          <input
            id="edit-product-brand"
            type="text"
            placeholder="ShopForYou Studio"
            {...register("brand")}
            className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="edit-product-image"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Primary image URL
          </label>
          <input
            id="edit-product-image"
            type="url"
            placeholder="https://..."
            {...register("imageUrl")}
            className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.imageUrl && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.imageUrl.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="edit-product-description"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Description
          </label>
          <textarea
            id="edit-product-description"
            rows={4}
            {...register("description")}
            className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.description.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5 text-amber-400" />
          )}
          Save Product Details
        </button>
      </div>
    </form>
  );
}

function VariantRow({
  variant,
  onSaved,
}: {
  variant: ProductVariant;
  onSaved: () => void;
}) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdateVariantFormValues>({
    resolver: zodResolver(updateVariantSchema),
    resetOptions: { keepDirtyValues: true },
    values: {
      price: String(variant.price),
      discountPrice:
        variant.discountPrice !== undefined && variant.discountPrice !== null
          ? String(variant.discountPrice)
          : "",
      stock: String(variant.stock),
      isActive: variant.isActive ?? true,
    },
  });

  const onSubmit = async (values: UpdateVariantFormValues) => {
    try {
      await updateProductVariant(variant._id, {
        price: Number(values.price),
        discountPrice: values.discountPrice
          ? Number(values.discountPrice)
          : null,
        stock: Number(values.stock),
        isActive: values.isActive,
      });
      toast.success("Variant updated", variant.sku);
      onSaved();
    } catch (err) {
      toast.error(
        "Variant update failed",
        err instanceof Error ? err.message : "Could not update variant.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-4 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-zinc-900 ring-1 ring-zinc-200">
          <Tag className="h-3 w-3 text-amber-600" />
          SKU: {variant.sku}
        </span>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
          <input
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-zinc-300"
          />
          Active
        </label>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:items-end">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Price ($)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            {...register("price")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.price && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Discount ($)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Optional"
            {...register("discountPrice")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.discountPrice && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.discountPrice.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Stock
          </label>
          <input
            type="number"
            min="0"
            {...register("stock")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.stock && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5 text-amber-400" />
          )}
          Save SKU
        </button>
      </div>
    </form>
  );
}

function AddVariantForm({
  productId,
  onCreated,
}: {
  productId: string;
  onCreated: () => void;
}) {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateVariantFormValues>({
    resolver: zodResolver(createVariantSchema),
    defaultValues: {
      sku: "",
      price: "",
      discountPrice: "",
      stock: "10",
    },
  });

  const onSubmit = async (values: CreateVariantFormValues) => {
    try {
      await createProductVariant({
        productId,
        sku: values.sku.trim(),
        attributes: {},
        price: Number(values.price),
        ...(values.discountPrice
          ? { discountPrice: Number(values.discountPrice) }
          : {}),
        stock: Number(values.stock),
      });
      toast.success("Variant added", values.sku.trim());
      reset({ sku: "", price: "", discountPrice: "", stock: "10" });
      onCreated();
    } catch (err) {
      toast.error(
        "Could not add variant",
        err instanceof Error ? err.message : "Failed to create variant.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-xl border border-dashed border-zinc-300 bg-white p-4 space-y-3"
    >
      <p className="text-xs font-semibold text-zinc-900">Add New SKU Variant</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:items-end">
        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            SKU
          </label>
          <input
            type="text"
            placeholder="SFY-1002"
            {...register("sku")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.sku && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.sku.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Price ($)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="99.00"
            {...register("price")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.price && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Discount ($)
          </label>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Optional"
            {...register("discountPrice")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.discountPrice && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.discountPrice.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-600">
            Stock
          </label>
          <input
            type="number"
            min="0"
            {...register("stock")}
            className="mt-1 h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
          />
          {errors.stock && (
            <p className="mt-1 text-[11px] text-rose-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-300 bg-zinc-50 px-3.5 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 disabled:opacity-60 transition-colors"
        >
          {isSubmitting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Plus className="h-3.5 w-3.5 text-amber-600" />
          )}
          Add SKU
        </button>
      </div>
    </form>
  );
}

export default function SellerEditProductPage() {
  const { id } = useParams<{ id: string }>();
  const toast = useToast();
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchEditBundle = useCallback(async () => {
    const [store, products, categories] = await Promise.all([
      getMyStore().catch(() => null),
      getMyProducts(),
      getCategories().catch(() => []),
    ]);

    const product = products.find((p) => p._id === id) ?? null;

    return {
      store,
      product,
      categories: categories.filter((c) => c.isActive),
    };
  }, [id]);

  const { data, error, loading, refetch } = useAsyncData(
    fetchEditBundle,
    `seller-edit-product:${id}`,
  );

  const store = data?.store ?? null;
  const product = data?.product ?? null;
  const categories = data?.categories ?? [];

  const canSubmitForReview =
    store?.status === "approved" &&
    (!product?.status ||
      product.status === "draft" ||
      product.status === "rejected");

  const handleSubmitReview = async () => {
    if (!product) return;
    setSubmittingReview(true);
    try {
      await submitProductForReview(product._id);
      toast.success("Product submitted for admin review");
      refetch();
    } catch (err) {
      toast.error(
        "Submit failed",
        err instanceof Error ? err.message : "Could not submit for review.",
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="h-20 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
        <div className="h-96 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      </div>
    );
  }

  if (error) {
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
          icon={<Package className="h-5 w-5 text-amber-600" />}
          title="Could not load product"
          description={error}
          onRetry={refetch}
          actionHref="/seller/products"
          actionLabel="Back to Products"
        />
      </div>
    );
  }

  if (!product) {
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
          icon={<Package className="h-5 w-5 text-amber-600" />}
          title="Product not found in your store"
          description="This product may have been removed or belongs to another store."
          actionHref="/seller/products"
          actionLabel="Return to My Products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/seller/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Products
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
              Edit Product
            </h2>
            {product.status && <StatusBadge status={product.status} />}
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Updating <span className="font-semibold text-zinc-800">{product.name}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canSubmitForReview && (
            <button
              type="button"
              disabled={submittingReview}
              onClick={handleSubmitReview}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 text-xs font-semibold text-white hover:bg-amber-500 disabled:opacity-60 transition-colors"
            >
              {submittingReview ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              Submit for Review
            </button>
          )}
          <Link
            href={`/products/${product._id}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors"
          >
            Preview
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      <ProductDetailsForm
        product={product}
        categories={categories}
        onSaved={refetch}
      />

      <section className="space-y-4 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
        <div>
          <h3 className="text-base font-bold text-zinc-950">
            Pricing, Stock & Variants
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500">
            Update SKU pricing and stock levels or add another SKU variant.
          </p>
        </div>

        {product.variants.length > 0 ? (
          <div className="space-y-3">
            {product.variants.map((variant) => (
              <VariantRow
                key={variant._id}
                variant={variant}
                onSaved={refetch}
              />
            ))}
          </div>
        ) : (
          <p className="rounded-xl bg-amber-50 px-4 py-3 text-xs text-amber-800">
            No variants configured yet. Add an initial SKU variant below so
            shoppers can see a price and purchase this product.
          </p>
        )}

        <AddVariantForm productId={product._id} onCreated={refetch} />
      </section>
    </div>
  );
}
