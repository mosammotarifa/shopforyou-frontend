"use client";

import React, { useCallback, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  createAddress,
  deleteAddress,
  getMyAddresses,
  updateAddress,
} from "@/services/address.service";
import type { Address, AddressInput } from "@/types/address.types";
import { useAsyncData } from "@/lib/use-async-data";

const EMPTY_FORM: AddressInput = {
  fullName: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Bangladesh",
  isDefault: false,
};

export default function AccountAddressesPage() {
  const fetchAddresses = useCallback(() => getMyAddresses(), []);
  const { data: addresses, error, loading, refetch } = useAsyncData(
    fetchAddresses,
    "addresses"
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<AddressInput>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  const openEdit = (addr: Address) => {
    setEditingId(addr._id);
    setForm({
      fullName: addr.fullName,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state ?? "",
      postalCode: addr.postalCode,
      country: addr.country,
      isDefault: addr.isDefault,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setActionError(null);
    setNotice(null);
    setSubmitting(true);
    try {
      if (editingId) {
        await updateAddress(editingId, form);
        setNotice("Address updated.");
      } else {
        await createAddress(form);
        setNotice("Address saved.");
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not save address."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    setActionError(null);
    setNotice(null);
    try {
      await deleteAddress(id);
      setNotice("Address removed.");
      refetch();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not delete address."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 border-b border-zinc-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-950">
            Saved Addresses
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Manage your shipping and billing destinations for faster checkout.
          </p>
        </div>

        <button
          type="button"
          onClick={showForm ? () => setShowForm(false) : openCreate}
          className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          {showForm ? "Close Form" : "Add Address"}
        </button>
      </div>

      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}
      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="address-fullname"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Full name
              </label>
              <input
                id="address-fullname"
                type="text"
                required
                value={form.fullName}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fullName: e.target.value }))
                }
                placeholder="Alex Morgan"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Phone
              </label>
              <input
                id="address-phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
                placeholder="+880 1700-000000"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="address-line"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Address line
              </label>
              <input
                id="address-line"
                type="text"
                required
                value={form.addressLine}
                onChange={(e) =>
                  setForm((f) => ({ ...f, addressLine: e.target.value }))
                }
                placeholder="House 12, Road 4, Dhanmondi"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address-city"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                City
              </label>
              <input
                id="address-city"
                type="text"
                required
                value={form.city}
                onChange={(e) =>
                  setForm((f) => ({ ...f, city: e.target.value }))
                }
                placeholder="Dhaka"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address-state"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                State / Division
              </label>
              <input
                id="address-state"
                type="text"
                value={form.state}
                onChange={(e) =>
                  setForm((f) => ({ ...f, state: e.target.value }))
                }
                placeholder="Dhaka"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address-postal"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Postal code
              </label>
              <input
                id="address-postal"
                type="text"
                required
                value={form.postalCode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, postalCode: e.target.value }))
                }
                placeholder="1209"
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address-country"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
              >
                Country
              </label>
              <input
                id="address-country"
                type="text"
                required
                value={form.country}
                onChange={(e) =>
                  setForm((f) => ({ ...f, country: e.target.value }))
                }
                className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.isDefault)}
              onChange={(e) =>
                setForm((f) => ({ ...f, isDefault: e.target.checked }))
              }
              className="h-4 w-4 rounded border-zinc-300"
            />
            Set as default shipping address
          </label>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-9 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingId ? "Update Address" : "Save Address"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-2xl bg-zinc-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-12 text-center">
          <AlertCircle className="h-6 w-6 text-rose-600" />
          <p className="mt-2 text-sm font-semibold text-zinc-950">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </button>
        </div>
      ) : !addresses || addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 px-4 py-12 text-center">
          <MapPin className="h-6 w-6 text-zinc-400" />
          <p className="mt-3 text-sm font-medium text-zinc-900">
            No saved addresses yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Add a delivery address so it can be auto-selected during checkout.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className="flex flex-col justify-between rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-zinc-950">
                    {addr.fullName}
                  </p>
                  {addr.isDefault && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      Default
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  {addr.addressLine}, {addr.city}
                  {addr.state ? `, ${addr.state}` : ""} {addr.postalCode}
                </p>
                <p className="text-xs text-zinc-500">{addr.country}</p>
                <p className="mt-1 text-xs text-zinc-500">{addr.phone}</p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-zinc-200/70 pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-200/60"
                >
                  <Pencil className="h-3 w-3" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(addr._id)}
                  className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
