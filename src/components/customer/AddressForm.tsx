"use client";

import React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { ADDRESS_LABELS, BANGLADESH_DIVISIONS } from "@/constants";
import { normalizeBangladeshPhone } from "@/lib/validation";
import type { Address, AddressInput, AddressLabel } from "@/types/address.types";
import { addressSchema, type AddressFormValues } from "@/validators";

interface AddressFormProps {
  initialAddress?: Address | null;
  defaultIsDefault?: boolean;
  submitLabel?: string;
  onCancel?: () => void;
  onSubmitAddress: (payload: AddressInput) => Promise<void>;
}

const LABEL_TEXT: Record<AddressLabel, string> = {
  home: "Home",
  office: "Office",
  other: "Other",
};

export default function AddressForm({
  initialAddress,
  defaultIsDefault = false,
  submitLabel = "Save Address",
  onCancel,
  onSubmitAddress,
}: AddressFormProps) {
  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    resetOptions: { keepDirtyValues: true },
    values: initialAddress
      ? {
          label: initialAddress.label ?? "home",
          fullName: initialAddress.fullName,
          phone: initialAddress.phone,
          division: initialAddress.division || "Dhaka",
          district: initialAddress.district,
          area: initialAddress.area,
          streetAddress: initialAddress.streetAddress,
          postalCode: initialAddress.postalCode ?? "",
          isDefault: Boolean(initialAddress.isDefault),
        }
      : {
          label: "home",
          fullName: "",
          phone: "",
          division: "Dhaka",
          district: "",
          area: "",
          streetAddress: "",
          postalCode: "",
          isDefault: defaultIsDefault,
        },
  });

  const selectedLabel = useWatch({ control, name: "label" });

  const handleFormSubmit = async (values: AddressFormValues) => {
    const payload: AddressInput = {
      label: values.label,
      fullName: values.fullName.trim(),
      phone: normalizeBangladeshPhone(values.phone),
      division: values.division.trim(),
      district: values.district.trim(),
      area: values.area.trim(),
      streetAddress: values.streetAddress.trim(),
      ...(values.postalCode?.trim()
        ? { postalCode: values.postalCode.trim() }
        : {}),
      isDefault: values.isDefault,
    };
    await onSubmitAddress(payload);
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      noValidate
      className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5"
    >
      <div>
        <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-700">
          Address label
        </span>
        <div className="mt-2 flex flex-wrap gap-2">
          {ADDRESS_LABELS.map((option) => {
            const active = selectedLabel === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() =>
                  setValue("label", option, { shouldValidate: true })
                }
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-zinc-950 text-white"
                    : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                {LABEL_TEXT[option]}
              </button>
            );
          })}
        </div>
        {errors.label && (
          <p className="mt-1 text-xs text-rose-600">{errors.label.message}</p>
        )}
      </div>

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
            placeholder="Alex Morgan"
            {...register("fullName")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="address-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Phone (Bangladesh)
          </label>
          <input
            id="address-phone"
            type="tel"
            inputMode="numeric"
            placeholder="01712345678"
            {...register("phone")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="address-division"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Division
          </label>
          <select
            id="address-division"
            {...register("division")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          >
            <option value="">Select division</option>
            {BANGLADESH_DIVISIONS.map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>
          {errors.division && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.division.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="address-district"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            District
          </label>
          <input
            id="address-district"
            type="text"
            placeholder="Dhaka"
            {...register("district")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.district && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.district.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="address-area"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Area / Thana
          </label>
          <input
            id="address-area"
            type="text"
            placeholder="Dhanmondi"
            {...register("area")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.area && (
            <p className="mt-1 text-xs text-rose-600">{errors.area.message}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="address-postal"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Postal code (optional)
          </label>
          <input
            id="address-postal"
            type="text"
            placeholder="1209"
            {...register("postalCode")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="address-street"
            className="block text-xs font-semibold uppercase tracking-wider text-zinc-700"
          >
            Street address
          </label>
          <input
            id="address-street"
            type="text"
            placeholder="House 12, Road 4, Block A"
            {...register("streetAddress")}
            className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:outline-none"
          />
          {errors.streetAddress && (
            <p className="mt-1 text-xs text-rose-600">
              {errors.streetAddress.message}
            </p>
          )}
        </div>
      </div>

      <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
        <input
          type="checkbox"
          {...register("isDefault")}
          className="h-4 w-4 rounded border-zinc-300"
        />
        Set as default shipping address
      </label>

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="h-9 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-5 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
