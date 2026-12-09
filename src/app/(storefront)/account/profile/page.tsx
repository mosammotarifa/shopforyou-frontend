"use client";

import React, { useCallback, useState } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  ImageIcon,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { getProfile, updateProfile } from "@/services/user.service";
import { useAsyncData } from "@/lib/use-async-data";

export default function AccountProfilePage() {
  const { data: session, isPending } = useSession();

  const fetchProfile = useCallback(() => getProfile().catch(() => null), []);
  const { data: profileRes, loading, refetch } = useAsyncData(
    fetchProfile,
    "user-profile"
  );

  const profile = profileRes?.data;

  const [nameInput, setNameInput] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState<string | null>(null);
  const [imageInput, setImageInput] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (isPending || loading) {
    return (
      <div className="space-y-4">
        <div className="h-7 w-44 animate-pulse rounded-lg bg-zinc-100" />
        <div className="h-11 w-full animate-pulse rounded-xl bg-zinc-100" />
        <div className="h-11 w-full animate-pulse rounded-xl bg-zinc-100" />
        <div className="h-11 w-full animate-pulse rounded-xl bg-zinc-100" />
      </div>
    );
  }

  const resolvedName = nameInput ?? profile?.name ?? session?.user?.name ?? "";
  const resolvedPhone =
    phoneInput ?? profile?.phone ?? session?.user?.phone ?? "";
  const resolvedImage =
    imageInput ?? profile?.image ?? session?.user?.image ?? "";
  const resolvedEmail = profile?.email ?? session?.user?.email ?? "";
  const resolvedRole = profile?.role ?? session?.user?.role ?? "customer";
  const isVerified = profile?.emailVerified ?? session?.user?.emailVerified;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setNotice(null);
    setError(null);
    setSaving(true);

    try {
      const payload = {
        name: resolvedName.trim(),
        ...(resolvedPhone.trim() ? { phone: resolvedPhone.trim() } : {}),
        ...(resolvedImage.trim() ? { image: resolvedImage.trim() } : {}),
      };

      try {
        const res = await updateProfile(payload);
        setNotice(res.message || "Profile updated successfully.");
      } catch {
        // Fallback to Better Auth client user update if backend route is offline
        await authClient.updateUser({
          name: payload.name,
          ...(payload.image ? { image: payload.image } : {}),
          ...(payload.phone ? { phone: payload.phone } : {}),
        });
        setNotice("Better Auth profile updated.");
      }
      refetch();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-zinc-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
            Profile Settings
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your personal details, avatar, and Better Auth account info.
          </p>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-zinc-950 text-sm font-bold text-white">
          {resolvedImage ? (
            <Image
              src={resolvedImage}
              alt={resolvedName || "Avatar"}
              width={48}
              height={48}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            (resolvedName || resolvedEmail || "U").charAt(0).toUpperCase()
          )}
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-xl space-y-5">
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
              required
              value={resolvedName}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Alex Morgan"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Email address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="profile-email"
              type="email"
              disabled
              value={resolvedEmail}
              placeholder="Not signed in"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-100 pl-10 pr-3.5 text-sm text-zinc-500"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Phone number
          </label>
          <div className="relative mt-1.5">
            <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              id="profile-phone"
              type="tel"
              value={resolvedPhone}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="+880 1700-000000"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>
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
              value={resolvedImage}
              onChange={(e) => setImageInput(e.target.value)}
              placeholder="https://..."
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-10 pr-3.5 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-600">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-600" />
            Role:{" "}
            <span className="font-semibold uppercase text-zinc-900">
              {resolvedRole}
            </span>
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
              isVerified
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {isVerified ? "Email Verified" : "Unverified Email"}
          </span>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-zinc-950 px-6 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60 transition-colors"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
