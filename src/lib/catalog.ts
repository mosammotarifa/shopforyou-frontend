import type { Product, ProductVariant } from "@/types/product.types";

export interface StoredCartItem {
  id: string;
  variantId: string;
  sku: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
}

const CART_STORAGE_KEY = "shopforyou_cart";
const WISHLIST_STORAGE_KEY = "shopforyou_wishlist";
export const STORE_UPDATED_EVENT = "shopforyou:store-updated";

let cachedCartRaw: string | null = null;
let cachedCartItems: StoredCartItem[] = [];
const EMPTY_CART: StoredCartItem[] = [];

let cachedWishlistRaw: string | null = null;
let cachedWishlistIds: string[] = [];
const EMPTY_WISHLIST: string[] = [];

function emitStoreUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_UPDATED_EVENT));
  }
}

export function subscribeStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener(STORE_UPDATED_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(STORE_UPDATED_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function getServerCartCountSnapshot(): number {
  return 0;
}

export function getServerCartSnapshot(): StoredCartItem[] {
  return EMPTY_CART;
}

export function getServerWishlistSnapshot(): string[] {
  return EMPTY_WISHLIST;
}

function writeCart(items: StoredCartItem[]): StoredCartItem[] {
  const serialized = JSON.stringify(items);
  cachedCartRaw = serialized;
  cachedCartItems = items;
  window.localStorage.setItem(CART_STORAGE_KEY, serialized);
  emitStoreUpdate();
  return items;
}

export function readStoredCart(): StoredCartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (raw === cachedCartRaw) {
      return cachedCartItems;
    }
    cachedCartRaw = raw;
    cachedCartItems = raw ? (JSON.parse(raw) as StoredCartItem[]) : EMPTY_CART;
    return cachedCartItems;
  } catch {
    return EMPTY_CART;
  }
}

export function addToStoredCart(
  product: Product,
  variant: ProductVariant
): StoredCartItem[] {
  const current = readStoredCart();
  const effectivePrice =
    variant.discountPrice !== undefined && variant.discountPrice < variant.price
      ? variant.discountPrice
      : variant.price;

  const existing = current.find(
    (item) => item.id === product._id && item.variantId === variant._id
  );

  const updated = existing
    ? current.map((item) =>
        item.id === product._id && item.variantId === variant._id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    : [
        ...current,
        {
          id: product._id,
          variantId: variant._id,
          sku: variant.sku,
          name: product.name,
          price: effectivePrice,
          image: product.images?.[0],
          quantity: 1,
        },
      ];

  return writeCart(updated);
}

export function updateStoredCartQuantity(
  id: string,
  variantId: string,
  quantity: number
): StoredCartItem[] {
  const current = readStoredCart();
  const updated =
    quantity <= 0
      ? current.filter(
          (item) => !(item.id === id && item.variantId === variantId)
        )
      : current.map((item) =>
          item.id === id && item.variantId === variantId
            ? { ...item, quantity }
            : item
        );
  return writeCart(updated);
}

export function removeFromStoredCart(
  id: string,
  variantId: string
): StoredCartItem[] {
  const current = readStoredCart();
  return writeCart(
    current.filter((item) => !(item.id === id && item.variantId === variantId))
  );
}

export function clearStoredCart(): StoredCartItem[] {
  return writeCart([]);
}

export function readStoredCartCount(): number {
  return readStoredCart().reduce((sum, item) => sum + item.quantity, 0);
}

export function readStoredWishlist(): string[] {
  if (typeof window === "undefined") return EMPTY_WISHLIST;
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (raw === cachedWishlistRaw) {
      return cachedWishlistIds;
    }
    cachedWishlistRaw = raw;
    cachedWishlistIds = raw ? (JSON.parse(raw) as string[]) : EMPTY_WISHLIST;
    return cachedWishlistIds;
  } catch {
    return EMPTY_WISHLIST;
  }
}

export function toggleStoredWishlist(productId: string): string[] {
  const current = readStoredWishlist();
  const updated = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  const serialized = JSON.stringify(updated);
  cachedWishlistRaw = serialized;
  cachedWishlistIds = updated;
  window.localStorage.setItem(WISHLIST_STORAGE_KEY, serialized);
  emitStoreUpdate();
  return updated;
}
