"use client";

import React, { useCallback, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import AddressForm from "@/components/customer/AddressForm";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import {
  createAddress,
  deleteAddress,
  getMyAddresses,
  updateAddress,
} from "@/services/address.service";
import type { Address, AddressInput } from "@/types/address.types";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";

export default function AccountAddressesPage() {
  const fetchAddresses = useCallback(() => getMyAddresses(), []);
  const { data: addresses, error, loading, refetch } = useAsyncData(
    fetchAddresses,
    "addresses"
  );

  const toast = useToast();
  const confirmDelete = useConfirm<Address>();
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const openCreate = () => {
    setEditingAddress(null);
    setActionError(null);
    setShowForm(true);
  };

  const openEdit = (addr: Address) => {
    setEditingAddress(addr);
    setActionError(null);
    setShowForm(true);
  };

  const handleSaveAddress = async (payload: AddressInput) => {
    setActionError(null);
    setNotice(null);

    try {
      if (editingAddress) {
        await updateAddress(editingAddress._id, payload);
        setNotice("Address updated.");
        toast.success("Address updated");
      } else {
        await createAddress(payload);
        setNotice("Address saved.");
        toast.success("Address saved");
      }
      setShowForm(false);
      setEditingAddress(null);
      refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not save address.";
      setActionError(msg);
      toast.error("Save failed", msg);
    }
  };

  const handleConfirmDelete = async () => {
    const target = confirmDelete.target;
    if (!target) return;
    setActionError(null);
    setNotice(null);
    setDeleting(true);
    try {
      await deleteAddress(target._id);
      setNotice("Address removed.");
      toast.success("Address removed");
      confirmDelete.closeConfirm();
      refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not delete address.";
      setActionError(msg);
      toast.error("Delete failed", msg);
    } finally {
      setDeleting(false);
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
        <AddressForm
          initialAddress={editingAddress}
          defaultIsDefault={(addresses?.length ?? 0) === 0}
          submitLabel={editingAddress ? "Update Address" : "Save Address"}
          onCancel={() => {
            setShowForm(false);
            setEditingAddress(null);
          }}
          onSubmitAddress={handleSaveAddress}
        />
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
        <EmptyStateCard
          icon={<MapPin className="h-5 w-5" />}
          title="No saved addresses loaded"
          description="Your saved shipping addresses will appear here once they become available."
          onRetry={refetch}
          compact
        />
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
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-zinc-950">
                      {addr.fullName}
                    </p>
                    <span className="rounded-full bg-zinc-200/70 px-2 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                      {addr.label}
                    </span>
                  </div>
                  {addr.isDefault && (
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-700">
                      Default
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-zinc-600">
                  {addr.streetAddress}
                  {addr.area ? `, ${addr.area}` : ""}
                </p>
                <p className="text-xs text-zinc-500">
                  {[addr.district, addr.division].filter(Boolean).join(", ")}
                  {addr.postalCode ? ` - ${addr.postalCode}` : ""}
                </p>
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
                  onClick={() => confirmDelete.requestConfirm(addr)}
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

      <ConfirmDialog
        open={confirmDelete.isOpen}
        title="Delete saved address?"
        description={`Remove "${confirmDelete.target?.fullName ?? ""}" from your saved addresses?`}
        confirmLabel="Delete Address"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={confirmDelete.closeConfirm}
      />
    </div>
  );
}
