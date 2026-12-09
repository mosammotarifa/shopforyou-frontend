export interface WishlistItem {
  _id: string;
  productId: string;
  createdAt: string;
}

export interface Wishlist {
  _id: string;
  customerId: string;
  items: WishlistItem[];
}

export interface WishlistResponse {
  success: boolean;
  message: string;
  data: Wishlist;
}