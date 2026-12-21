"use client";

import React, { Suspense, useCallback, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Check,
  Heart,
  Loader2,
  MessageSquare,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store as StoreIcon,
  Truck,
} from "lucide-react";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import { useToast } from "@/hooks/useToast";
import { useSession } from "@/lib/auth-client";
import { addToStoredCart } from "@/lib/catalog";
import { useAsyncData } from "@/lib/use-async-data";
import { formatCurrency, formatDate } from "@/lib/utils";
import { addToCart as addToRemoteCart } from "@/services/cart.service";
import { getMyOrders, getOrderDetails } from "@/services/order.service";
import { getProductDetails } from "@/services/product.service";
import {
  createReview,
  getProductRatingSummary,
  getProductReviews,
} from "@/services/review.service";
import { addToWishlist, removeFromWishlist } from "@/services/wishlist.service";
import type { Order } from "@/types/order.types";
import type { ProductVariant } from "@/types/product.types";
import { reviewSchema, type ReviewFormValues } from "@/validators";

function isPaidOrDeliveredOrder(order: Order): boolean {
  const paymentStatus = (order.paymentStatus ?? "").toLowerCase();
  return (
    paymentStatus === "paid" ||
    paymentStatus === "success" ||
    order.status === "delivered"
  );
}

function ProductDetailContent() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const urlOrderId = searchParams.get("orderId") ?? "";
  const toast = useToast();
  const { data: session } = useSession();
  const isAdmin = (session?.user?.role as string | undefined) === "admin";
  const isCustomer = Boolean(session?.user) && !isAdmin;

  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [addedToBag, setAddedToBag] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistNotice, setWishlistNotice] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const fetchProductBundle = useCallback(async () => {
    const [detailResult, reviews, summary] = await Promise.all([
      getProductDetails(id).catch(() => null),
      getProductReviews(id).catch(() => []),
      getProductRatingSummary(id).catch(() => null),
    ]);

    const resolvedProductId = detailResult?.product?._id ?? id;
    let eligibleOrders: Order[] = [];

    if (isCustomer) {
      const ordersRes = await getMyOrders({ page: 1, limit: 30 }).catch(
        () => null
      );
      const paidCandidates = (ordersRes?.orders ?? []).filter(
        isPaidOrDeliveredOrder
      );

      if (paidCandidates.length > 0) {
        const detailedOrders = await Promise.all(
          paidCandidates
            .slice(0, 15)
            .map((o) => getOrderDetails(o._id).catch(() => null))
        );
        eligibleOrders = detailedOrders.filter(
          (o): o is Order =>
            o !== null &&
            o.items.some((item) => item.productId === resolvedProductId)
        );
      }
    }

    return {
      product: detailResult?.product ?? null,
      store: detailResult?.store ?? detailResult?.product?.store ?? null,
      category: detailResult?.category ?? detailResult?.product?.category ?? null,
      reviews,
      summary,
      eligibleOrders,
    };
  }, [id, isCustomer]);

  const { data, error, loading, refetch } = useAsyncData(
    fetchProductBundle,
    `product:${id}:${isCustomer ? "customer" : "guest"}`
  );

  const product = data?.product ?? null;
  const sellerStore = data?.store ?? product?.store ?? null;
  const productCategory = data?.category ?? product?.category ?? null;
  const eligibleOrders = data?.eligibleOrders ?? [];
  const defaultOrderId =
    (urlOrderId &&
    eligibleOrders.some((order) => order._id === urlOrderId)
      ? urlOrderId
      : eligibleOrders[0]?._id) ?? "";

  const variants = product?.variants ?? [];
  const activeVariant: ProductVariant | undefined =
    variants.find((v) => v._id === selectedVariantId) ??
    variants.find((v) => v.stock > 0) ??
    variants[0];

  const {
    control,
    register,
    setValue,
    reset,
    handleSubmit,
    formState: { errors: reviewErrors, isSubmitting: submittingReview },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    resetOptions: { keepDirtyValues: true },
    values: {
      orderId: defaultOrderId,
      rating: 5,
      title: "",
      comment: "",
    },
  });

  const selectedRating = useWatch({ control, name: "rating" });

  const handleAddToCart = async () => {
    if (!product || !activeVariant) return;
    addToStoredCart(product, activeVariant);
    setAddedToBag(true);
    if (session?.user && !isAdmin) {
      try {
        await addToRemoteCart({ variantId: activeVariant._id, quantity: 1 });
      } catch {
        // Preserved in local bag if offline/unauthenticated.
      }
    }
    toast.success("Added to bag", product.name);
    setTimeout(() => setAddedToBag(false), 1200);
  };

  const handleWishlistToggle = async () => {
    const targetId = product?._id ?? id;
    setWishlistNotice(null);
    try {
      if (wishlisted) {
        await removeFromWishlist(targetId);
        setWishlisted(false);
        setWishlistNotice("Removed from wishlist.");
      } else {
        await addToWishlist(targetId);
        setWishlisted(true);
        setWishlistNotice("Saved to your wishlist.");
      }
    } catch (err) {
      setWishlistNotice(
        err instanceof Error ? err.message : "Sign in to sync your wishlist."
      );
    }
  };

  const onSubmitReview = async (values: ReviewFormValues) => {
    setReviewError(null);
    setReviewSuccess(false);
    try {
      await createReview({
        productId: product?._id ?? id,
        orderId: values.orderId,
        rating: values.rating,
        title: values.title.trim(),
        comment: values.comment.trim(),
      });
      reset({
        orderId: defaultOrderId,
        rating: 5,
        title: "",
        comment: "",
      });
      setReviewSuccess(true);
      toast.success("Review submitted", "Thank you for reviewing this product.");
      refetch();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not submit review.";
      setReviewError(msg);
      toast.error("Review failed", msg);
    }
  };

  const effectivePrice =
    activeVariant?.discountPrice !== undefined &&
    activeVariant.discountPrice < activeVariant.price
      ? activeVariant.discountPrice
      : activeVariant?.price;

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/products"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Products
      </Link>

      {loading ? (
        <div className="mt-6 h-96 animate-pulse rounded-3xl bg-white border border-zinc-200" />
      ) : error ? (
        <EmptyStateCard
          title="Product details aren't available yet"
          description="This item may no longer be published or your catalog isn't reachable right now. Try refreshing or browse all products."
          onRetry={refetch}
          actionHref="/products"
          actionLabel="Browse Products"
          rounded="3xl"
          className="mt-6"
        />
      ) : (
        <div className="mt-6 space-y-10">
          {/* Product Overview Card */}
          <div className="grid grid-cols-1 gap-10 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-10 lg:grid-cols-12">
            <div className="flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl bg-zinc-100 lg:col-span-6">
              {product?.images?.[0] ? (
                <Image
                  src={product.images[0]}
                  alt={product.name}
                  width={640}
                  height={480}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                <ShoppingBag className="h-16 w-16 text-zinc-400" strokeWidth={1.4} />
              )}
            </div>

            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {productCategory && (
                    <Link
                      href={`/products?categoryId=${productCategory._id}`}
                      className="rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 hover:bg-indigo-100"
                    >
                      {productCategory.name}
                    </Link>
                  )}
                  {product?.brand && (
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-700">
                      {product.brand}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-800">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    {(
                      data?.summary?.averageRating ??
                      product?.averageRating ??
                      0
                    ).toFixed(1)}
                    <span className="font-normal text-zinc-400">
                      ({data?.summary?.totalReviews ?? product?.reviewCount ?? 0}{" "}
                      reviews)
                    </span>
                  </span>
                </div>

                <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                  {product?.name ?? `Product #${id}`}
                </h1>

                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  {product?.description ??
                    "Product details will populate when matching your catalog backend."}
                </p>

                {sellerStore && (
                  <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-zinc-950 text-amber-400">
                        {sellerStore.logo ? (
                          <Image
                            src={sellerStore.logo}
                            alt={sellerStore.name}
                            width={44}
                            height={44}
                            unoptimized
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <StoreIcon className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                          Sold by Seller Store
                        </p>
                        <Link
                          href={`/stores/${sellerStore.slug}`}
                          className="block truncate text-sm font-bold text-zinc-950 hover:text-indigo-600"
                        >
                          {sellerStore.name}
                        </Link>
                      </div>
                    </div>
                    <Link
                      href={`/stores/${sellerStore.slug}`}
                      className="inline-flex h-8 shrink-0 items-center rounded-full border border-zinc-200 bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 transition-colors"
                    >
                      Visit Store
                    </Link>
                  </div>
                )}

                {effectivePrice !== undefined && activeVariant && (
                  <div className="mt-5 flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-zinc-950">
                      {formatCurrency(effectivePrice)}
                    </span>
                    {activeVariant.discountPrice !== undefined &&
                      activeVariant.discountPrice < activeVariant.price && (
                        <span className="text-base text-zinc-400 line-through">
                          {formatCurrency(activeVariant.price)}
                        </span>
                      )}
                    <span
                      className={`ml-auto rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        activeVariant.stock > 0
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {activeVariant.stock > 0
                        ? `${activeVariant.stock} in stock`
                        : "Out of stock"}
                    </span>
                  </div>
                )}

                {product && variants.length > 0 && (
                  <div className="mt-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Select Variant (SKU)
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {variants.map((variant) => {
                        const selected = activeVariant?._id === variant._id;
                        return (
                          <button
                            key={variant._id}
                            type="button"
                            onClick={() => setSelectedVariantId(variant._id)}
                            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                              selected
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-200 bg-zinc-50 text-zinc-800 hover:border-zinc-300"
                            }`}
                          >
                            {variant.sku} ·{" "}
                            {formatCurrency(
                              variant.discountPrice ?? variant.price
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 space-y-4 border-t border-zinc-100 pt-6">
                {isAdmin ? (
                  <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2.5 text-xs text-zinc-600">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>
                        Admin accounts can inspect listings but cannot purchase
                        products or save wishlists.
                      </span>
                    </div>
                    <Link
                      href="/admin/products"
                      className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 transition-colors"
                    >
                      Manage Products
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        disabled={!product || !activeVariant || activeVariant.stock <= 0}
                        onClick={handleAddToCart}
                        className={`inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-colors disabled:opacity-50 ${
                          addedToBag
                            ? "bg-emerald-600"
                            : "bg-zinc-950 hover:bg-zinc-800"
                        }`}
                      >
                        {addedToBag ? (
                          <>
                            <Check className="h-4 w-4" />
                            Added to Bag
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-4 w-4" />
                            Add to Cart
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleWishlistToggle}
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-zinc-200 px-5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            wishlisted ? "fill-rose-500 text-rose-500" : ""
                          }`}
                        />
                        {wishlisted ? "Saved" : "Wishlist"}
                      </button>
                    </div>

                    {wishlistNotice && (
                      <p className="text-xs text-zinc-500">{wishlistNotice}</p>
                    )}
                  </>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs text-zinc-500">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-zinc-700" />
                    Express delivery over $75
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-zinc-700" />
                    30-day verified returns
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Reviews & Rating Summary */}
          <div
            id="write-review"
            className="grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            <section className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-5 h-fit space-y-5">
              <h2 className="text-lg font-bold text-zinc-950">
                {isAdmin ? "Review Moderation" : "Write a Review"}
              </h2>

              {isAdmin ? (
                <div className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600">
                  <p>
                    Administrator accounts cannot submit customer reviews on
                    products. Use the Admin Console to approve or reject
                    customer reviews.
                  </p>
                  <Link
                    href="/admin/reviews"
                    className="inline-flex h-9 items-center rounded-full bg-zinc-950 px-4 font-semibold text-white hover:bg-zinc-800 transition-colors"
                  >
                    Open Review Moderation
                  </Link>
                </div>
              ) : !session?.user ? (
                <div className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs text-zinc-600">
                  <p>
                    Sign in to your customer account to review products you have
                    purchased and paid for.
                  </p>
                  <Link
                    href={`/sign-in?callbackUrl=${encodeURIComponent(`/products/${id}`)}`}
                    className="inline-flex h-9 items-center rounded-full bg-zinc-950 px-4 font-semibold text-white hover:bg-zinc-800 transition-colors"
                  >
                    Sign in to Review
                  </Link>
                </div>
              ) : eligibleOrders.length === 0 ? (
                <div className="space-y-4 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs text-amber-900">
                  <p className="font-semibold">Verified purchase required</p>
                  <p className="leading-relaxed text-amber-800">
                    Reviews can be submitted once you have a paid or delivered
                    order containing this product.
                  </p>
                  <Link
                    href="/orders"
                    className="inline-flex h-9 items-center rounded-full bg-zinc-950 px-4 font-semibold text-white hover:bg-zinc-800 transition-colors"
                  >
                    View My Orders
                  </Link>
                </div>
              ) : (
                <>
                  {reviewSuccess && (
                    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                      Review submitted successfully!
                    </p>
                  )}
                  {reviewError && (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
                      {reviewError}
                    </p>
                  )}

                  <form
                    onSubmit={handleSubmit(onSubmitReview)}
                    noValidate
                    className="space-y-4"
                  >
                    <div>
                      <label
                        htmlFor="review-order"
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-600"
                      >
                        Verified Paid Order
                      </label>
                      <select
                        id="review-order"
                        {...register("orderId")}
                        className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs font-semibold text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                      >
                        {eligibleOrders.map((ord) => (
                          <option key={ord._id} value={ord._id}>
                            Order #{ord.orderNumber} · {formatCurrency(ord.total)}
                          </option>
                        ))}
                      </select>
                      {reviewErrors.orderId && (
                        <p className="mt-1 text-xs text-rose-600">
                          {reviewErrors.orderId.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-600">
                        Rating
                      </span>
                      <div className="mt-2 flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              setValue("rating", star, { shouldValidate: true })
                            }
                            aria-label={`Rate ${star} stars`}
                            className="p-1"
                          >
                            <Star
                              className={`h-5 w-5 ${
                                star <= (selectedRating ?? 5)
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-zinc-300"
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="review-title"
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-600"
                      >
                        Review Title
                      </label>
                      <input
                        id="review-title"
                        type="text"
                        placeholder="Great quality and fast delivery"
                        {...register("title")}
                        className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                      />
                      {reviewErrors.title && (
                        <p className="mt-1 text-xs text-rose-600">
                          {reviewErrors.title.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="review-comment"
                        className="block text-xs font-semibold uppercase tracking-wider text-zinc-600"
                      >
                        Comment
                      </label>
                      <textarea
                        id="review-comment"
                        rows={3}
                        {...register("comment")}
                        placeholder="Share your thoughts on quality, fit, and performance..."
                        className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-900 focus:border-zinc-950 focus:bg-white focus:outline-none"
                      />
                      {reviewErrors.comment && (
                        <p className="mt-1 text-xs text-rose-600">
                          {reviewErrors.comment.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={submittingReview}
                      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-zinc-950 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                    >
                      {submittingReview && (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      )}
                      Submit Review
                    </button>
                  </form>
                </>
              )}
            </section>

            <section className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <h2 className="text-lg font-bold text-zinc-950">
                  Customer Reviews ({data?.reviews.length ?? 0})
                </h2>
                {data?.summary && (
                  <span className="text-xs font-semibold text-zinc-700">
                    {data.summary.averageRating.toFixed(1)} / 5.0 average
                  </span>
                )}
              </div>

              {!data?.reviews.length ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 bg-zinc-50/50 py-12 text-center">
                  <MessageSquare className="h-6 w-6 text-zinc-400" />
                  <p className="mt-2.5 text-sm font-medium text-zinc-900">
                    No reviews yet
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Be the first customer to review this product.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-zinc-100">
                  {data.reviews.map((review) => (
                    <li key={review._id} className="py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }, (_, idx) => (
                            <Star
                              key={idx}
                              className={`h-3.5 w-3.5 ${
                                idx < review.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-zinc-200"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] text-zinc-400">
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                      {review.title && (
                        <p className="mt-2 text-sm font-semibold text-zinc-950">
                          {review.title}
                        </p>
                      )}
                      <p className="mt-1 text-sm text-zinc-700">
                        {review.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-3xl border border-zinc-200 bg-white" />
        </main>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
