"use client";

import React, { useCallback, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Package,
  RotateCcw,
  Store as StoreIcon,
  Truck,
  XCircle,
} from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import EmptyStateCard from "@/components/shared/EmptyStateCard";
import { cancelMyOrder, getOrderDetails } from "@/services/order.service";
import { getMyPayments, initiatePayment } from "@/services/payment.service";
import { requestRefund } from "@/services/refund.service";
import { useAsyncData } from "@/hooks/useAsyncData";
import { useConfirm } from "@/hooks/useConfirm";
import { useToast } from "@/hooks/useToast";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { formatCurrency } from "@/lib/utils";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();

  const fetchOrderBundle = useCallback(async () => {
    const [order, payments] = await Promise.all([
      getOrderDetails(id),
      getMyPayments().catch(() => []),
    ]);
    const matchingPayment = payments.find((p) => p.orderId === order._id) ?? null;
    return { order, matchingPayment };
  }, [id]);

  const { data, error, loading, refetch } = useAsyncData(
    fetchOrderBundle,
    `order:${id}`
  );

  const toast = useToast();
  const confirmCancel = useConfirm<string>();
  const [actionBusy, setActionBusy] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showRefundForm, setShowRefundForm] = useState(false);
  const [refundReason, setRefundReason] = useState("");
  const [refundDescription, setRefundDescription] = useState("");

  const order = data?.order;
  const payment = data?.matchingPayment;

  const handleCancelOrder = async () => {
    const targetOrderId = order?._id || id;
    if (!targetOrderId) return;
    setActionError(null);
    setActionNotice(null);
    setActionBusy(true);
    try {
      await cancelMyOrder(targetOrderId);
      setActionNotice("Order cancelled successfully.");
      toast.success("Order cancelled");
      confirmCancel.closeConfirm();
      refetch();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Could not cancel order.";
      setActionError(msg);
      toast.error("Cancel failed", msg);
    } finally {
      setActionBusy(false);
    }
  };

  const handlePayNow = async () => {
    const targetOrderId = order?._id || id;
    if (!targetOrderId) return;
    setActionError(null);
    setActionBusy(true);
    try {
      const result = await initiatePayment({ orderId: targetOrderId });
      if (result.paymentUrl) {
        if (!/^https?:\/\//i.test(result.paymentUrl)) {
          throw new Error("Invalid payment redirect URL received.");
        }
        window.location.href = result.paymentUrl;
      } else {
        setActionNotice(`Payment initiated: ${result.paymentId}`);
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Could not initiate payment."
      );
    } finally {
      setActionBusy(false);
    }
  };

  const handleRequestRefund = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!order || !refundReason.trim()) return;
    setActionError(null);
    setActionNotice(null);
    setActionBusy(true);
    try {
      await requestRefund({
        orderId: order._id,
        reason: refundReason.trim(),
        description: refundDescription.trim() || undefined,
      });
      setShowRefundForm(false);
      setRefundReason("");
      setRefundDescription("");
      setActionNotice("Refund request submitted.");
      toast.success("Refund request submitted");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not submit refund request.";
      setActionError(msg);
      toast.error("Refund request failed", msg);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Orders
      </Link>

      {loading ? (
        <div className="mt-6 h-72 animate-pulse rounded-3xl bg-white border border-zinc-200" />
      ) : error || !order ? (
        <EmptyStateCard
          title="Order details aren&apos;t available"
          description="This order may not exist or couldn&apos;t be retrieved right now. Try refreshing or return to your orders."
          onRetry={refetch}
          actionHref="/orders"
          actionLabel="View My Orders"
          rounded="3xl"
          className="mt-6"
        />
      ) : (
        <div className="mt-6 rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-xs sm:p-8 space-y-6">
          <div className="flex flex-col gap-3 border-b border-zinc-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.status} />
                {order.paymentStatus && (
                  <StatusBadge status={order.paymentStatus} />
                )}
                {order.paymentMethod && (
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-zinc-700">
                    {order.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : "Stripe Online"}
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-zinc-950">
                Order #{order.orderNumber}
              </h1>
              <p className="mt-0.5 text-xs text-zinc-500">
                Placed on {new Date(order.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {order.status === "pending" && (
                <>
                  {order.paymentMethod !== "cod" &&
                    order.paymentStatus !== "paid" &&
                    payment?.status !== "success" &&
                    payment?.status !== "paid" && (
                      <button
                        type="button"
                        disabled={actionBusy}
                        onClick={handlePayNow}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white hover:bg-zinc-800 disabled:opacity-50"
                      >
                        <CreditCard className="h-3.5 w-3.5 text-amber-400" />
                        Pay with Stripe
                      </button>
                    )}
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => confirmCancel.requestConfirm(order._id || id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 px-4 text-xs font-semibold text-rose-600 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Order
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setShowRefundForm((prev) => !prev)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-200 px-4 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Request Refund
              </button>
            </div>
          </div>

          {order.status === "pending" && (
            <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-xs text-amber-950">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="font-semibold">Awaiting seller approval</p>
                <p className="mt-0.5 leading-relaxed text-amber-800">
                  {order.paymentMethod === "cod"
                    ? "Your Cash on Delivery order request has been sent to the seller. Once approved, they will prepare and ship your items."
                    : order.paymentStatus === "paid" ||
                        order.paymentStatus === "success" ||
                        payment?.status === "paid" ||
                        payment?.status === "success"
                      ? "Your Stripe payment is confirmed. The seller is reviewing your order request for approval and fulfillment."
                      : "Complete Stripe checkout above so the seller can review, approve, and ship your order."}
                </p>
              </div>
            </div>
          )}

          {order.status !== "cancelled" && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {[
                { key: "placed", label: "Order Placed", icon: CreditCard, minIndex: 0 },
                { key: "confirmed", label: "Seller Approved", icon: CheckCircle2, minIndex: 1 },
                { key: "processing", label: "Processing", icon: Package, minIndex: 2 },
                { key: "shipped", label: "Shipped", icon: Truck, minIndex: 3 },
                { key: "delivered", label: "Delivered", icon: CheckCircle2, minIndex: 4 },
              ].map((step) => {
                const statusOrder = [
                  "pending",
                  "confirmed",
                  "processing",
                  "shipped",
                  "delivered",
                ];
                const currentIdx = Math.max(0, statusOrder.indexOf(order.status));
                const reached = currentIdx >= step.minIndex;
                const Icon = step.icon;

                return (
                  <div
                    key={step.key}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                      reached
                        ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                        : "border-zinc-200/80 bg-zinc-50/60 text-zinc-400"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${
                        reached ? "text-emerald-600" : "text-zinc-400"
                      }`}
                    />
                    <span className="truncate font-semibold">{step.label}</span>
                  </div>
                );
              })}
            </div>
          )}

          {actionNotice && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {actionNotice}
            </div>
          )}
          {actionError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {actionError}
            </div>
          )}

          {showRefundForm && (
            <form
              onSubmit={handleRequestRefund}
              className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4"
            >
              <h2 className="text-sm font-semibold text-zinc-950">
                Request a Refund
              </h2>
              <input
                type="text"
                required
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Reason (e.g., Damaged item, wrong size)"
                className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm"
              />
              <textarea
                rows={2}
                value={refundDescription}
                onChange={(e) => setRefundDescription(e.target.value)}
                placeholder="Additional details (optional)"
                className="w-full rounded-xl border border-zinc-200 bg-white p-3 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRefundForm(false)}
                  className="h-9 rounded-full border border-zinc-200 bg-white px-4 text-xs font-semibold text-zinc-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-zinc-950 px-4 text-xs font-semibold text-white disabled:opacity-50"
                >
                  {actionBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Submit Request
                </button>
              </div>
            </form>
          )}

          {/* Line Items Grouped by Seller Store */}
          {order.subOrders && order.subOrders.length > 0 ? (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
                Items by Seller ({order.items.length})
              </h2>
              {order.subOrders.map((sub) => {
                const canReviewOrder =
                  order.paymentStatus === "paid" ||
                  order.paymentStatus === "success" ||
                  order.status === "delivered";

                return (
                  <div
                    key={sub._id}
                    className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 bg-zinc-50/70 px-4 py-3">
                      <div className="flex items-center gap-2 text-xs">
                        <StoreIcon className="h-3.5 w-3.5 text-amber-600" />
                        <span className="text-zinc-500">Sold by</span>
                        {sub.store ? (
                          <Link
                            href={`/stores/${sub.store.slug}`}
                            className="font-bold text-zinc-950 hover:text-indigo-600"
                          >
                            {sub.store.name}
                          </Link>
                        ) : (
                          <span className="font-semibold text-zinc-800">
                            Seller #{sub.sellerId ?? sub.storeId ?? sub._id}
                          </span>
                        )}
                      </div>
                      <StatusBadge status={sub.status} />
                    </div>
                    <ul className="divide-y divide-zinc-100 px-4">
                      {sub.items.map((item, idx) => (
                        <li
                          key={`${item.productId}-${item.variantId}-${idx}`}
                          className="flex flex-wrap items-center justify-between gap-4 py-3.5 text-sm"
                        >
                          <div>
                            <Link
                              href={`/products/${item.productId}`}
                              className="font-semibold text-zinc-950 hover:text-indigo-600"
                            >
                              {item.productName}
                            </Link>
                            <p className="text-xs text-zinc-500">
                              {item.sku ? `SKU: ${item.sku} · ` : ""}Qty:{" "}
                              {item.quantity} × {formatCurrency(item.price)}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            {canReviewOrder && (
                              <Link
                                href={`/products/${item.productId}?orderId=${order._id}#write-review`}
                                className="inline-flex h-8 items-center rounded-full border border-indigo-200 bg-indigo-50 px-3 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                              >
                                Write Review
                              </Link>
                            )}
                            <span className="font-bold text-zinc-950">
                              {formatCurrency(item.total)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          ) : (
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
                Items ({order.items.length})
              </h2>
              <ul className="mt-3 divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 px-4">
                {order.items.map((item, idx) => (
                  <li
                    key={`${item.productId}-${item.variantId}-${idx}`}
                    className="flex items-center justify-between gap-4 py-3.5 text-sm"
                  >
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-semibold text-zinc-950 hover:text-indigo-600"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-zinc-500">
                        Qty: {item.quantity} × {formatCurrency(item.price)}
                      </p>
                    </div>
                    <span className="font-bold text-zinc-950">
                      {formatCurrency(item.total)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Totals & Payment */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-2 text-xs">
              <p className="font-semibold uppercase tracking-wider text-zinc-500">
                Payment Summary
              </p>
              {payment ? (
                <>
                  <p className="text-zinc-800">
                    Status:{" "}
                    <span className="font-semibold uppercase">
                      {payment.status}
                    </span>
                  </p>
                  <p className="text-zinc-600">
                    Method: {payment.paymentMethod} · Tx:{" "}
                    <span className="font-mono">{payment.transactionId}</span>
                  </p>
                </>
              ) : (
                <p className="text-zinc-500">No payment record found yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/50 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Shipping</span>
                <span>{formatCurrency(order.shippingCost)}</span>
              </div>
              <div className="flex justify-between border-t border-zinc-200 pt-2 font-bold text-zinc-950">
                <span>Total</span>
                <span>{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        <ConfirmDialog
          open={confirmCancel.isOpen}
          title="Cancel this order?"
          description={`Are you sure you want to cancel Order #${order.orderNumber}?`}
          confirmLabel="Yes, Cancel Order"
          busy={actionBusy}
          onConfirm={handleCancelOrder}
          onCancel={confirmCancel.closeConfirm}
        />
      </div>
      )}
    </main>
  );
}
