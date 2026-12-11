import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  Clock,
  CreditCard,
  FileText,
  LogIn,
  LogOut,
  Package,
  RefreshCw,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import {
  ORDER_CANCEL_WINDOW_MS,
  OrderReceipt,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
} from '../types/store';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import { cancelCustomerOrder } from '../services/storeService';
import { formatCurrencyAmount, resolveOrderCurrency } from '../lib/currency';

interface CustomerOrdersModalProps {
  isOpen: boolean;
  authReady: boolean;
  user: User | null;
  orders: OrderReceipt[];
  loading: boolean;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onOpenInvoice: (order: OrderReceipt) => void;
}

const CANCEL_REASONS = [
  'Changed my mind',
  'Ordered wrong pad size / pack',
  'Want to update delivery address or payment method',
  'Delivery timeline does not match schedule',
];

function formatRemainingWindow(msRemaining: number): string {
  if (msRemaining <= 0) return '0m left';
  const totalMinutes = Math.floor(msRemaining / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${Math.max(1, minutes)}m left`;
}

function StatusLabel({ status }: { status: OrderStatus }) {
  const map: Record<
    OrderStatus,
    { label: string; color: string; Icon: React.FC<{ className?: string }> }
  > = {
    pending: { label: 'Order Received', color: 'text-[#8E5B17]', Icon: Clock },
    packed: { label: 'Packed & Ready', color: 'text-[#16225B]', Icon: Package },
    shipped: { label: 'On the Way', color: 'text-[#8E1742]', Icon: Truck },
    delivered: { label: 'Delivered', color: 'text-[#2C6B49]', Icon: Check },
    cancelled: { label: 'Cancelled', color: 'text-[#7B5B6B]', Icon: XCircle },
  };
  const cfg = map[status] ?? map.pending;
  const Icon = cfg.Icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${cfg.color}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}

export const CustomerOrdersModal: React.FC<CustomerOrdersModalProps> = ({
  isOpen,
  authReady,
  user,
  orders,
  loading,
  onClose,
  onRefresh,
  onOpenInvoice,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState(CANCEL_REASONS[0]);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setNowMs(Date.now());
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const handleConfirmCancel = async (order: OrderReceipt) => {
    const elapsed = Date.now() - order.createdAtMs;
    if (elapsed > ORDER_CANCEL_WINDOW_MS) {
      setActionError(
        `Order ${order.orderNumber} is past the 24-hour cancellation window.`
      );
      setConfirmingOrderId(null);
      return;
    }

    setActionError(null);
    setCancellingId(order.id);
    try {
      await cancelCustomerOrder(order.id, order.paymentStatus, cancelReason);
      setConfirmingOrderId(null);
      await onRefresh();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not cancel order. The 24-hour cancellation window may have expired.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="My Orders and Invoices"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16225B]/45 p-4 backdrop-blur-xs print:hidden"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#EAD6DF] bg-[#FDF7F9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAD6DF] bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-medium text-[#16225B]">
              My Orders &amp; Invoices
            </h2>
            <p className="mt-0.5 text-xs text-[#6B4A5B]">
              Track delivery, view payment details, or cancel within 24 hours of placing an order
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close orders dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5CED8] text-[#543746] hover:bg-[#F8ECF1] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!authReady ? (
            <p className="py-10 text-center text-sm text-[#6B4A5B]">
              Loading your account...
            </p>
          ) : !user ? (
            <div className="rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center">
              <h3 className="font-display text-xl font-medium text-[#16225B]">
                Sign in to view your orders
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#543746]">
                Sign in with the Google account you used at checkout to track orders, cancel within 24 hours, or print tax invoices.
              </p>
              <button
                type="button"
                onClick={() => signInWithGoogle().catch(() => {})}
                className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#8E1742] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#701033] cursor-pointer"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Continue with Google</span>
              </button>
            </div>
          ) : (
            <div>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAD6DF] bg-white px-4 py-3 text-xs">
                <span className="text-[#543746]">
                  Signed in as <strong className="text-[#16225B]">{user.email}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onRefresh}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E5CED8] px-3 py-1 text-xs font-medium text-[#16225B] hover:border-[#8E1742] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => signOutUser()}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E5CED8] px-3 py-1 text-xs font-medium text-[#543746] hover:text-[#8E1742] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="mb-4 flex items-center gap-2 rounded-xl border border-[#8E1742]/30 bg-[#FFF2F5] px-4 py-3 text-xs font-medium text-[#8E1742]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{actionError}</span>
                </div>
              )}

              {loading ? (
                <div className="rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center text-sm text-[#6B4A5B]">
                  Fetching your orders...
                </div>
              ) : orders.length === 0 ? (
                <div className="rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center">
                  <p className="font-display text-xl text-[#16225B]">
                    No orders found yet
                  </p>
                  <p className="mt-1.5 text-sm text-[#6B4A5B]">
                    Once you complete checkout, your order and official invoice will appear right here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => {
                    const msRemaining =
                      ORDER_CANCEL_WINDOW_MS - (nowMs - order.createdAtMs);
                    const isEligibleStatus =
                      order.status === 'pending' || order.status === 'packed';
                    const canCancel = isEligibleStatus && msRemaining > 0;
                    const isConfirming = confirmingOrderId === order.id;
                    const paymentLabel =
                      PAYMENT_METHOD_LABELS[order.paymentMethod] || 'UPI / Card';
                    const orderCurrency = resolveOrderCurrency(
                      order.currency,
                      order.total
                    );

                    return (
                      <div
                        key={order.id}
                        className="rounded-2xl border border-[#EAD6DF] bg-white p-5"
                      >
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B4A5B]">
                              <span className="font-semibold text-[#16225B]">
                                {order.orderNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{order.createdAtLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span>{order.items.length} item(s)</span>
                            </div>

                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#543746]">
                              <StatusLabel status={order.status} />
                              <span aria-hidden="true">·</span>
                              <span>
                                {order.shippingMethodName} ({order.shippingEta})
                              </span>
                            </div>

                            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B4A5B]">
                              <span className="inline-flex items-center gap-1 font-medium text-[#16225B]">
                                <CreditCard className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                                {paymentLabel}
                                {order.paymentReference ? ` (${order.paymentReference})` : ''}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="uppercase tracking-wider text-[11px]">
                                Payment: {order.paymentStatus}
                              </span>
                            </div>

                            {order.trackingNumber && (
                              <p className="mt-1.5 text-xs text-[#16225B]">
                                Tracking #: <span className="font-mono font-semibold">{order.trackingNumber}</span>
                              </p>
                            )}

                            {order.status === 'cancelled' && (
                              <p className="mt-1.5 text-xs text-[#8E1742]">
                                Cancelled{order.cancelledAtLabel ? ` (${order.cancelledAtLabel})` : ''}
                                {order.cancelReason ? ` · ${order.cancelReason}` : ''}
                              </p>
                            )}

                            {isEligibleStatus && (
                              <p className="mt-1.5 text-[11px] font-medium text-[#6B4A5B]">
                                {canCancel
                                  ? `24h Cancellation open · ${formatRemainingWindow(msRemaining)}`
                                  : '24-hour cancellation window closed'}
                              </p>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2.5 sm:justify-end">
                            <div className="mr-2 text-left sm:text-right">
                              <p className="text-base font-semibold tabular-nums text-[#16225B]">
                                {formatCurrencyAmount(order.total, orderCurrency, true)}
                              </p>
                            </div>

                            {canCancel && !isConfirming && (
                              <button
                                type="button"
                                onClick={() => {
                                  setActionError(null);
                                  setCancelReason(CANCEL_REASONS[0]);
                                  setConfirmingOrderId(order.id);
                                }}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#EBC0CB] bg-[#FFF5F7] px-3.5 py-2 text-xs font-medium text-[#8E1742] whitespace-nowrap hover:bg-[#FCE6EC] cursor-pointer"
                              >
                                <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Cancel Order</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onOpenInvoice(order)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#F8ECF1] px-3.5 py-2 text-xs font-medium text-[#16225B] whitespace-nowrap hover:bg-[#8E1742] hover:text-white cursor-pointer"
                            >
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>View GST Invoice</span>
                            </button>
                          </div>
                        </div>

                        {/* Inline 24-hour Cancellation Confirmation Box */}
                        {isConfirming && (
                          <div className="mt-4 rounded-xl border border-[#F0C8D9] bg-[#FDF7F9] p-4">
                            <p className="text-xs font-semibold text-[#16225B]">
                              Cancel Order {order.orderNumber} (Within 24h Window)
                            </p>
                            <p className="mt-1 text-xs text-[#543746]">
                              Payment Method: <strong>{paymentLabel}</strong> —{' '}
                              {order.paymentStatus === 'paid'
                                ? 'Amount will automatically switch to Refunded status (UPI / Credit / Debit Card refund in 3–5 business days).'
                                : 'Order cancels immediately with zero fee.'}
                            </p>

                            <div className="mt-3">
                              <label
                                htmlFor={`cancel-reason-${order.id}`}
                                className="block text-[11px] font-semibold text-[#16225B]"
                              >
                                Select reason for cancellation
                              </label>
                              <select
                                id={`cancel-reason-${order.id}`}
                                value={cancelReason}
                                onChange={(e) => setCancelReason(e.target.value)}
                                className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-xs text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                              >
                                {CANCEL_REASONS.map((r) => (
                                  <option key={r} value={r}>
                                    {r}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setConfirmingOrderId(null)}
                                disabled={cancellingId === order.id}
                                className="min-h-[36px] rounded-lg border border-[#E5CED8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#543746] hover:text-[#16225B] cursor-pointer"
                              >
                                Keep Order
                              </button>
                              <button
                                type="button"
                                disabled={cancellingId === order.id}
                                onClick={() => void handleConfirmCancel(order)}
                                className="min-h-[36px] rounded-lg bg-[#8E1742] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#701033] disabled:opacity-50 cursor-pointer"
                              >
                                {cancellingId === order.id
                                  ? 'Cancelling...'
                                  : 'Confirm Cancel Order'}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
