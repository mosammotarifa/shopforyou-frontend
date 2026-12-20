"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckCircle2,
  ImageIcon,
  Loader2,
  Lock,
  Mail,
  Pencil,
  Phone,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { getProfile, updateProfile } from "@/services/user.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useToast } from "@/hooks/useToast";
import { normalizeBangladeshPhone } from "@/lib/validation";
import { profileSchema, type ProfileFormValues } from "@/validators";

export default function ProfileEditor() {
  const router = useRouter();
  const toast = useToast();
  const { data: session, isPending } = useSession();

  const fetchProfile = useCallback(() => getProfile().catch(() => null), []);
  const { data: profileRes, loading, refetch } = useAsyncData(
    fetchProfile,
    "user-profile"
  );

  const profile = profileRes?.data;

  const [isEditing, setIsEditing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    mode: "onChange",
    defaultValues: {
      name: "",
      phone: "",
      image: "",
    },
  });

  if (isPending || loading) {
    return (
      <div className="space-y-4">
        <div className="h-7 w-44 animate-pulse rounded-lg bg-zinc-100" />
        <div className="h-24 w-full animate-pulse rounded-2xl bg-zinc-100" />
        <div className="h-44 w-full animate-pulse rounded-2xl bg-zinc-100" />
      </div>
    );
  }

  const resolvedName = profile?.name ?? session?.user?.name ?? "";
  const resolvedPhone = profile?.phone ?? session?.user?.phone ?? "";
  const resolvedImage = profile?.image ?? session?.user?.image ?? "";
  const resolvedEmail = profile?.email ?? session?.user?.email ?? "";
  const resolvedRole = profile?.role ?? session?.user?.role ?? "customer";
  const isVerified = profile?.emailVerified ?? session?.user?.emailVerified;

  const startEditing = () => {
    setNotice(null);
    setServerError(null);
    reset({
      name: resolvedName,
      phone: resolvedPhone,
      image: resolvedImage,
    });
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setServerError(null);
    reset({
      name: resolvedName,
      phone: resolvedPhone,
      image: resolvedImage,
    });
    setIsEditing(false);
  };

  const onSubmit = async (values: ProfileFormValues) => {
    setNotice(null);
    setServerError(null);

    try {
      const normalizedPhone = values.phone?.trim()
        ? normalizeBangladeshPhone(values.phone)
        : undefined;
      const trimmedImage = values.image?.trim() || undefined;

      const payload = {
        name: values.name.trim(),
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        ...(trimmedImage ? { image: trimmedImage } : {}),
      };

      try {
        const res = await updateProfile(payload);
        const message = res.message || "Profile updated successfully.";
        setNotice(message);
        toast.success("Profile saved", message);
      } catch {
        await authClient.updateUser({
          name: payload.name,
          ...(payload.image ? { image: payload.image } : {}),
          ...(payload.phone ? { phone: payload.phone } : {}),
        });
        setNotice("Profile updated successfully.");
        toast.success("Profile updated successfully.");
      }

      setIsEditing(false);
      refetch();
      router.refresh();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update profile.";
      setServerError(msg);
      toast.error("Update failed", msg);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-zinc-950 text-base font-bold text-white shadow-xs">
            {resolvedImage ? (
              <Image
                src={resolvedImage}
                alt={resolvedName || "Avatar"}
                width={56}
                height={56}
                unoptimized
                className="h-full w-full object-cover"
              />
            ) : (
              (resolvedName || resolvedEmail || "U").charAt(0).toUpperCase()
            )}
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
              My Profile
            </h1>
            <p className="mt-0.5 text-sm text-zinc-500">
              View and update your personal details. Email and role are fixed.
            </p>
          </div>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Profile
          </button>
        ) : (
          <button
            type="button"
            onClick={cancelEditing}
            disabled={isSubmitting}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 transition-colors"
          >
            <X className="h-3.5 w-3.5" />
            Cancel
          </button>
        )}
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {serverError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {serverError}
        </div>
      )}

      {!isEditing ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <User className="h-3.5 w-3.5" />
                Full Name
              </div>
              <p className="mt-1.5 text-sm font-semibold text-zinc-950">
                {resolvedName || "Not set"}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <Phone className="h-3.5 w-3.5" />
                Phone Number
              </div>
              <p className="mt-1.5 text-sm font-semibold text-zinc-950">
                {resolvedPhone || "Not provided"}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  <Mail className="h-3.5 w-3.5" />
                  Email Address
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                    isVerified
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {isVerified ? "Verified" : "Unverified"}
                </span>
              </div>
              <p className="mt-1.5 truncate text-sm font-semibold text-zinc-950">
                {resolvedEmail || "Not signed in"}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                Account Role
              </div>
              <p className="mt-1.5 text-sm font-semibold uppercase text-zinc-950">
                {resolvedRole}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              <ImageIcon className="h-3.5 w-3.5" />
              Avatar Image URL
            </div>
            <p className="mt-1.5 break-all text-sm text-zinc-700">
              {resolvedImage || "Using default avatar initial"}
            </p>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-xl space-y-5" noValidate>
          <div>
            <label
              htmlFor="profile-name"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Full name
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="profile-name"
                type="text"
                placeholder="Alex Morgan"
                {...register("name")}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
              />
            </div>
            {errors.name && (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-phone"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Phone number (Bangladesh)
            </label>
            <div className="relative mt-1.5">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="profile-phone"
                type="tel"
                inputMode="numeric"
                placeholder="01712345678"
                aria-invalid={Boolean(errors.phone)}
                {...register("phone")}
                className={`h-11 w-full rounded-xl border bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:bg-white focus:outline-none ${
                  errors.phone
                    ? "border-rose-400 focus:border-rose-500"
                    : "border-zinc-200 focus:border-zinc-950"
                }`}
              />
            </div>
            {errors.phone ? (
              <p className="mt-1 text-xs font-medium text-rose-600">
                {errors.phone.message}
              </p>
            ) : (
              <p className="mt-1 text-[11px] text-zinc-400">
                Must start with 01 followed by 9 digits (digit after 01 cannot be
                1 or 2).
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="profile-image"
              className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
            >
              Avatar image URL (optional)
            </label>
            <div className="relative mt-1.5">
              <ImageIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                id="profile-image"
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
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-email"
                className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500"
              >
                <span>Email address</span>
                <Lock className="h-3 w-3 text-zinc-400" />
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  readOnly
                  value={resolvedEmail}
                  className="h-10 w-full cursor-not-allowed rounded-xl border border-zinc-200 bg-zinc-100 pl-9 pr-3 text-xs text-zinc-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-zinc-500"
              >
                <span>Role</span>
                <Lock className="h-3 w-3 text-zinc-400" />
              </label>
              <div className="relative mt-1.5">
                <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  id="profile-role"
                  type="text"
                  disabled
                  readOnly
                  value={resolvedRole.toUpperCase()}
                  className="h-10 w-full cursor-not-allowed rounded-xl border border-zinc-200 bg-zinc-100 pl-9 pr-3 text-xs font-semibold text-zinc-500"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
            >
              {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={cancelEditing}
              disabled={isSubmitting}
              className="inline-flex h-10 items-center rounded-full border border-zinc-200 bg-white px-5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
