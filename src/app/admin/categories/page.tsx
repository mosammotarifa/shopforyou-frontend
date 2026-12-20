"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  FolderTree,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/services/category.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { categorySchema, type CategoryFormValues } from "@/validators";
import type { Category } from "@/types/category.types";

export default function AdminCategoriesPage() {
  const toast = useToast();
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const confirmDelete = useConfirm<Category>();

  const {
    register,
    reset,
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

  const fetchCategories = useCallback(() => getCategories(), []);
  const { data: categories, error, loading, refetch } = useAsyncData(
    fetchCategories,
    "admin-categories"
  );

  const filtered = (categories ?? []).filter((cat) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      (cat.name ?? "").toLowerCase().includes(q) ||
      (cat.slug ?? "").toLowerCase().includes(q)
    );
  });

  const openEdit = (category: Category) => {
    setNotice(null);
    setActionError(null);
    setEditingCat(category);
    reset({
      name: category.name,
      slug: category.slug ?? "",
      description: category.description ?? "",
      image: category.image ?? "",
      isActive: category.isActive,
    });
  };

  const closeEdit = () => {
    setEditingCat(null);
  };

  const handleSaveEdit = async (values: CategoryFormValues) => {
    if (!editingCat) return;
    setNotice(null);
    setActionError(null);

    try {
      const updated = await updateCategory(editingCat._id, {
        name: values.name.trim(),
        ...(values.description?.trim()
          ? { description: values.description.trim() }
          : {}),
        ...(values.image?.trim() ? { image: values.image.trim() } : {}),
        isActive: values.isActive,
      });
      const msg = `Category "${updated.name}" updated successfully.`;
      setNotice(msg);
      toast.success("Category updated", updated.name);
      closeEdit();
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update category.";
      setActionError(msg);
      toast.error("Update failed", msg);
    }
  };

  const handleToggleActive = async (category: Category) => {
    setNotice(null);
    setActionError(null);
    setBusyId(category._id);
    const nextActive = !category.isActive;
    try {
      const updated = await updateCategory(category._id, {
        name: category.name,
        isActive: nextActive,
      });
      const statusText = updated.isActive ? "active" : "inactive";
      setNotice(`Category "${updated.name}" is now ${statusText}.`);
      toast.success("Category status updated", `${updated.name}: ${statusText}`);
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update category.";
      setActionError(msg);
      toast.error("Status update failed", msg);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteConfirm = async () => {
    const category = confirmDelete.target;
    if (!category) return;
    setNotice(null);
    setActionError(null);
    setBusyId(category._id);
    try {
      await deleteCategory(category._id);
      if (editingCat?._id === category._id) {
        closeEdit();
      }
      setNotice(`Category "${category.name}" deleted.`);
      toast.success("Category deleted", category.name);
      confirmDelete.closeConfirm();
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not delete category.";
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
            Categories
          </h2>
          <p className="mt-1 text-sm text-zinc-500">
            Create, organize, and manage storefront product categories.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>

          <Link
            href="/admin/categories/create"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </Link>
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

      {editingCat && (
        <form
          onSubmit={handleSubmit(handleSaveEdit)}
          noValidate
          className="space-y-4 rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
            <div>
              <h3 className="text-sm font-bold text-zinc-950">
                Edit Category: {editingCat.name}
              </h3>
              <p className="text-xs text-zinc-500">
                Update the category name, description, image, or active status.
              </p>
            </div>
            <button
              type="button"
              onClick={closeEdit}
              aria-label="Close edit form"
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-cat-name"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Category Name
              </label>
              <input
                id="edit-cat-name"
                type="text"
                {...register("name")}
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="edit-cat-image"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Image URL
              </label>
              <input
                id="edit-cat-image"
                type="url"
                placeholder="https://..."
                {...register("image")}
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
              {errors.image && (
                <p className="mt-1 text-xs text-rose-600">
                  {errors.image.message}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="edit-cat-description"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Description
              </label>
              <textarea
                id="edit-cat-description"
                rows={2}
                {...register("description")}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              {...register("isActive")}
              className="h-4 w-4 rounded accent-indigo-600"
            />
            Active category
          </label>

          <div className="flex items-center gap-2.5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-60 transition-colors"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Save Changes
            </button>
            <button
              type="button"
              onClick={closeEdit}
              disabled={isSubmitting}
              className="inline-flex h-9 items-center rounded-xl border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-zinc-200 bg-white" />
      ) : error ? (
        <EmptyStateCard
          icon={<FolderTree className="h-5 w-5 text-indigo-600" />}
          title="No categories loaded yet"
          description="Marketplace categories will appear here once loaded, or you can create a new category now."
          onRetry={refetch}
          actionHref="/admin/categories/create"
          actionLabel="Add Category"
          compact
        />
      ) : filtered.length === 0 ? (
        <EmptyStateCard
          icon={<FolderTree className="h-5 w-5 text-indigo-600" />}
          title={
            search.trim()
              ? `No categories matched "${search}"`
              : "No categories created yet"
          }
          description="Add your first marketplace category so sellers can organize their product listings."
          actionHref="/admin/categories/create"
          actionLabel="Add Category"
          compact
        />
      ) : (
        <ul className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/80 bg-white px-6 shadow-xs">
          {filtered.map((cat) => (
            <li
              key={cat._id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-100 text-zinc-500">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      width={44}
                      height={44}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <FolderTree className="h-4.5 w-4.5" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-zinc-950">
                    {cat.name}
                  </p>
                  <p className="truncate text-xs text-zinc-500">
                    /{cat.slug}
                    {cat.description ? ` · ${cat.description}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <button
                  type="button"
                  disabled={busyId === cat._id}
                  onClick={() => handleToggleActive(cat)}
                  className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase transition-colors disabled:opacity-50 ${
                    cat.isActive
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
                >
                  {cat.isActive ? "Active" : "Inactive"}
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(cat)}
                  aria-label={`Edit ${cat.name}`}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 transition-colors"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>

                <button
                  type="button"
                  disabled={busyId === cat._id}
                  onClick={() => confirmDelete.requestConfirm(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={confirmDelete.isOpen}
        title="Delete category?"
        description={`Are you sure you want to delete "${confirmDelete.target?.name ?? ""}"? This action cannot be undone.`}
        confirmLabel="Delete Category"
        busy={Boolean(busyId)}
        onConfirm={handleDeleteConfirm}
        onCancel={confirmDelete.closeConfirm}
      />
    </div>
  );
}
