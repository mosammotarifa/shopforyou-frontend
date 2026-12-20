"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CheckCircle2,
  FolderPlus,
  ImageIcon,
  Loader2,
} from "lucide-react";
import { createCategory } from "@/services/category.service";
import { useToast } from "@/hooks/useToast";
import { toSlug } from "@/lib/utils";
import { categorySchema, type CategoryFormValues } from "@/validators";

export default function CreateAdminCategoryPage() {
  const router = useRouter();
  const toast = useToast();
  const [slugEdited, setSlugEdited] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    setValue,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      image: "",
      isActive: true,
    },
  });

  const watchedName = useWatch({ control, name: "name" });
  const watchedSlug = useWatch({ control, name: "slug" });
  const watchedImage = useWatch({ control, name: "image" });
  const resolvedSlug = slugEdited ? (watchedSlug ?? "") : toSlug(watchedName || "");

  const onSubmit = async (values: CategoryFormValues) => {
    setServerError(null);
    setSuccess(null);

    try {
      const slugValue = slugEdited ? values.slug?.trim() : toSlug(values.name);
      const created = await createCategory({
        name: values.name.trim(),
        ...(slugValue ? { slug: toSlug(slugValue) } : {}),
        ...(values.description?.trim()
          ? { description: values.description.trim() }
          : {}),
        ...(values.image?.trim() ? { image: values.image.trim() } : {}),
        isActive: values.isActive,
      });

      const msg = `Category "${created.name}" created successfully.`;
      setSuccess(msg);
      toast.success("Category created", created.name);
      setTimeout(() => {
        router.push("/admin/categories");
        router.refresh();
      }, 500);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not create category.";
      setServerError(msg);
      toast.error("Creation failed", msg);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/categories"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-600 hover:text-zinc-950 transition-colors"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Categories
      </Link>

      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3 border-b border-zinc-100 pb-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <FolderPlus className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-xl font-bold text-zinc-950">Add Category</h2>
            <p className="text-xs text-zinc-500">
              Create a new storefront category for sellers and shoppers.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
          {success && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {success}
            </div>
          )}
          {serverError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cat-name"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Category Name
              </label>
              <input
                id="cat-name"
                type="text"
                placeholder="e.g., Wireless Audio"
                {...register("name")}
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cat-slug"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Slug (optional)
              </label>
              <input
                id="cat-slug"
                type="text"
                value={resolvedSlug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setValue("slug", e.target.value, { shouldValidate: true });
                }}
                placeholder="wireless-audio"
                className="mt-1.5 h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 font-mono text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cat-description"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Description (optional)
            </label>
            <textarea
              id="cat-description"
              rows={3}
              placeholder="Short summary of products in this category..."
              {...register("description")}
              className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="cat-image"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Cover Image URL (optional)
            </label>
            <div className="relative mt-1.5">
              <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="cat-image"
                type="url"
                placeholder="https://..."
                {...register("image")}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>
            {errors.image && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.image.message}
              </p>
            )}

            {watchedImage?.trim() && !errors.image && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-zinc-200 bg-zinc-50 p-2.5">
                <Image
                  src={watchedImage.trim()}
                  alt="Category preview"
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 rounded-lg object-cover bg-white"
                />
                <span className="truncate text-xs text-zinc-500">
                  Image preview
                </span>
              </div>
            )}
          </div>

          <label className="flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs font-medium text-zinc-800 cursor-pointer">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded accent-indigo-600"
            />
            Active category (visible in storefront navigation and seller product
            forms)
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-6 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Category
            </button>

            <Link
              href="/admin/categories"
              className="inline-flex h-11 items-center rounded-xl border border-zinc-200 px-5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
