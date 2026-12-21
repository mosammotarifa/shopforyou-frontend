export const USER_ROLES = ["customer", "seller", "admin"] as const;
export const SIGNUP_ROLES = ["customer", "seller"] as const;
export const ADDRESS_LABELS = ["home", "office", "other"] as const;
export const BANGLADESH_DIVISIONS = [
  "Dhaka",
  "Chattogram",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Sylhet",
  "Rangpur",
  "Mymensingh",
] as const;

export const DEFAULT_PAGE_SIZE = 10;
export const PRODUCTS_PAGE_SIZE = 9;

export const ORDER_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200/80",
  confirmed: "bg-sky-50 text-sky-700 ring-sky-200/80",
  processing: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  shipped: "bg-violet-50 text-violet-700 ring-violet-200/80",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  cancelled: "bg-rose-50 text-rose-700 ring-rose-200/80",
};

export const PAYMENT_STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 ring-amber-200/80",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  failed: "bg-rose-50 text-rose-700 ring-rose-200/80",
  cancelled: "bg-zinc-100 text-zinc-700 ring-zinc-200/80",
  refunded: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
};

export const GENERIC_STATUS_STYLES: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
  pending: "bg-amber-50 text-amber-700 ring-amber-200/80",
  requested: "bg-amber-50 text-amber-700 ring-amber-200/80",
  processing: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  shipped: "bg-violet-50 text-violet-700 ring-violet-200/80",
  in_transit: "bg-indigo-50 text-indigo-700 ring-indigo-200/80",
  out_for_delivery: "bg-sky-50 text-sky-700 ring-sky-200/80",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200/80",
  failed: "bg-rose-50 text-rose-700 ring-rose-200/80",
  suspended: "bg-zinc-100 text-zinc-700 ring-zinc-200/80",
  inactive: "bg-zinc-100 text-zinc-600 ring-zinc-200/80",
  draft: "bg-zinc-100 text-zinc-600 ring-zinc-200/80",
};
