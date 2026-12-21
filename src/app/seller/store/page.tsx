"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Store as StoreIcon,
  XCircle,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import { normalizeBangladeshPhone } from "@/lib/validation";
import { getCategories } from "@/services/category.service";
import {
  createStore,
  getMyStore,
  updateMyStore,
} from "@/services/store.service";
import type { Store } from "@/types/store.types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import { storeSchema, type StoreFormValues } from "@/validators";

const STORE_STATUS_STYLE: Record<Store["status"], string> = {
  approved: "bg-emerald-50 text-emerald-700",
  pending: "bg-amber-50 text-amber-800",
  rejected: "bg-rose-50 text-rose-700",
  suspended: "bg-zinc-100 text-zinc-700",
};

export default function SellerStorePage() {
  const toast = useToast();
  const { data: session } = useSession();
  const fetchStoreBundle = useCallback(async () => {
    const [storeResult, categories] = await Promise.all([
      getMyStore().catch(() => null),
      getCategories().catch(() => []),
    ]);
    return {
      store: storeResult,
      categories: categories.filter((c) => c.isActive),
    };
  }, []);

  const { data, loading, refetch } = useAsyncData(
    fetchStoreBundle,
    "seller-my-store"
  );

  const existingStore = data?.store ?? null;
  const categories = data?.categories ?? [];
  const defaultEmail = existingStore?.email ?? session?.user?.email ?? "";
  const sessionPhone =
    (session?.user as { phone?: string | null } | undefined)?.phone ?? "";
  const defaultPhone = existingStore?.phone ?? sessionPhone;

  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<StoreFormValues>({
    resolver: zodResolver(storeSchema),
    resetOptions: { keepDirtyValues: true },
    values: existingStore
      ? {
          name: existingStore.name,
          email: defaultEmail,
          phone: defaultPhone,
          description: existingStore.description ?? "",
          logo: existingStore.logo ?? "",
          banner: existingStore.banner ?? "",
          categoryId: existingStore.categoryId ?? "",
          address: existingStore.address ?? "",
        }
      : {
          name: "",
          email: defaultEmail,
          phone: defaultPhone,
          description: "",
          logo: "",
          banner: "",
          categoryId: "",
          address: "",
        },
  });

  const onSubmit = async (values: StoreFormValues) => {
    setServerError(null);
    setSaved(null);

    try {
      const payload = {
        name: values.name.trim(),
        email: values.email.trim(),
        phone: normalizeBangladeshPhone(values.phone),
        description: values.description.trim(),
        ...(values.logo?.trim() ? { logo: values.logo.trim() } : {}),
        ...(values.banner?.trim() ? { banner: values.banner.trim() } : {}),
        ...(values.categoryId ? { categoryId: values.categoryId } : {}),
        ...(values.address?.trim() ? { address: values.address.trim() } : {}),
      };

      if (existingStore) {
        await updateMyStore(payload);
        setSaved("Store settings updated.");
        toast.success("Store settings updated");
      } else {
        await createStore(payload);
        setSaved("Store created and submitted for review.");
        toast.success("Store created and submitted for review");
      }
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save store details.";
      setServerError(msg);
      toast.error("Save failed", msg);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
            <StoreIcon className="h-3.5 w-3.5" />
            Store Profile
          </span>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
            {existingStore ? existingStore.name : "Create Your Storefront"}
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            {existingStore
              ? `Store handle: /${existingStore.slug}`
              : "Set up your ShopForYou seller storefront to begin listing products."}
          </p>
        </div>

        {existingStore && (
          <span
            className={`inline-flex items-center gap-1.5 self-start rounded-full px-3 py-1 text-xs font-semibold uppercase sm:self-center ${STORE_STATUS_STYLE[existingStore.status]}`}
          >
            {existingStore.status}
          </span>
        )}
      </div>

      {/* 3-Step Seller Onboarding Progress */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            step: "1. Seller Account",
            detail: "Account registered",
            done: true,
          },
          {
            step: "2. Store Profile & Approval",
            detail: existingStore
              ? existingStore.status === "approved"
                ? "Approved by admin"
                : existingStore.status === "pending"
                  ? "Pending admin approval"
                  : `Status: ${existingStore.status}`
              : "Submit details below",
            done: existingStore?.status === "approved",
          },
          {
            step: "3. Create Products",
            detail:
              existingStore?.status === "approved"
                ? "Unlocked & ready"
                : "Unlocks after approval",
            done: existingStore?.status === "approved",
          },
        ].map((item) => (
          <div
            key={item.step}
            className={`rounded-2xl border p-4 ${
              item.done
                ? "border-emerald-200 bg-emerald-50/50"
                : "border-zinc-200/80 bg-white"
            }`}
          >
            <p className="text-xs font-bold text-zinc-950">{item.step}</p>
            <p className="mt-0.5 text-xs text-zinc-500">{item.detail}</p>
          </div>
        ))}
      </div>

      {!loading && existingStore?.status === "pending" && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-900">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Application under review</p>
            <p className="mt-0.5 text-amber-800">
              Your store profile has been submitted for administrator approval.
              You will be able to create products once approved.
            </p>
          </div>
        </div>
      )}

      {!loading && existingStore?.status === "rejected" && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-900">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <div>
            <p className="font-semibold">Store application rejected</p>
            <p className="mt-0.5 text-rose-800">
              {existingStore.rejectionReason ||
                "Please update your store details below and resubmit for admin approval."}
            </p>
          </div>
        </div>
      )}

      {!loading && existingStore?.status === "suspended" && (
        <div className="flex items-start gap-3 rounded-2xl border border-zinc-300 bg-zinc-100 p-4 text-xs text-zinc-800">
          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-zinc-600" />
          <div>
            <p className="font-semibold">Store suspended</p>
            <p className="mt-0.5 text-zinc-600">
              Your storefront is currently suspended. Contact an administrator
              before listing new products.
            </p>
          </div>
        </div>
      )}

      {!loading && existingStore?.status === "approved" && (
        <div className="flex flex-col gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Store approved</p>
              <p className="text-emerald-800">
                Your store is active. You can now add and manage products.
              </p>
            </div>
          </div>
          <Link
            href="/seller/products/create"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-amber-400" />
            Create Product
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5 rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs"
        >
          {saved && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {saved}
            </div>
          )}
          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="store-name"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Store name
              </label>
              <input
                id="store-name"
                type="text"
                placeholder="Nordic Craft Studio"
                {...register("name")}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="store-category"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Primary category
              </label>
              <select
                id="store-category"
                {...register("categoryId")}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              >
                <option value="">Select category (optional)</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="store-email"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Store email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="store-email"
                  type="email"
                  placeholder="store@example.com"
                  {...register("email")}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="store-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Store phone (Bangladesh)
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="store-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="01712345678"
                  {...register("phone")}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
                />
              </div>
              {errors.phone ? (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.phone.message}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-zinc-500">
                  11 digits starting with 01 (e.g. 01712345678).
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="store-logo"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Logo URL (optional)
              </label>
              <input
                id="store-logo"
                type="url"
                placeholder="https://..."
                {...register("logo")}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.logo && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.logo.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="store-banner"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Banner URL (optional)
              </label>
              <input
                id="store-banner"
                type="url"
                placeholder="https://..."
                {...register("banner")}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.banner && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.banner.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="store-address"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Business address (optional)
              </label>
              <div className="relative mt-1.5">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="store-address"
                  type="text"
                  placeholder="Dhaka, Bangladesh"
                  {...register("address")}
                  className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="store-description"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Store description
              </label>
              <textarea
                id="store-description"
                rows={4}
                placeholder="Tell shoppers about your brand, products, and shipping policy..."
                {...register("description")}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {existingStore
                ? existingStore.status === "rejected"
                  ? "Update & Reapply"
                  : "Update Store Settings"
                : "Create Store & Apply for Approval"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
