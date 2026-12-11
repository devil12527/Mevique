import React, { useEffect, useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  BarChart3,
  Check,
  Clock,
  FileText,
  Lock,
  LogIn,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Trash2,
  Truck,
  XCircle,
} from 'lucide-react';
import {
  OrderReceipt,
  OrderStatus,
  PAYMENT_METHOD_LABELS,
  PaymentStatus,
  Product,
  ShippingMethod,
  StoreContactConfig,
} from '../types/store';
import {
  initializeDefaultShippingMethods,
  removeShippingMethod,
  saveCatalogOverride,
  saveShippingMethod,
  saveStoreContactConfig,
  updateOrderFulfillment,
} from '../services/storeService';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import { formatCurrencyAmount, resolveOrderCurrency } from '../lib/currency';

interface OwnerDashboardProps {
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  orders: OrderReceipt[];
  loadingOrders: boolean;
  products: Product[];
  shippingMethods: ShippingMethod[];
  shippingFromFirestore: boolean;
  contactConfig: StoreContactConfig;
  onExitAdmin: () => void;
  onRefreshOrders: () => Promise<void>;
  onRefreshShipping: () => Promise<void>;
  onRefreshCatalog: () => Promise<void>;
  onRefreshContact: () => Promise<void>;
  onOpenInvoice: (order: OrderReceipt) => void;
}

type AdminTab = 'analytics' | 'orders' | 'catalog' | 'shipping';

function StatusBadge({ status }: { status: OrderStatus }) {
  const map: Record<
    OrderStatus,
    { label: string; color: string; Icon: React.FC<{ className?: string }> }
  > = {
    pending: { label: 'Pending', color: 'text-[#8E5B17]', Icon: Clock },
    packed: { label: 'Packed', color: 'text-[#16225B]', Icon: Package },
    shipped: { label: 'Shipped', color: 'text-[#8E1742]', Icon: Truck },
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

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  authReady,
  user,
  isAdmin,
  orders,
  loadingOrders,
  products,
  shippingMethods,
  shippingFromFirestore,
  contactConfig,
  onExitAdmin,
  onRefreshOrders,
  onRefreshShipping,
  onRefreshCatalog,
  onRefreshContact,
  onOpenInvoice,
}) => {
  const [tab, setTab] = useState<AdminTab>('analytics');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [feedback, setFeedback] = useState('');

  // Order editing state
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('pending');
  const [draftPaymentStatus, setDraftPaymentStatus] = useState<PaymentStatus>('pending');
  const [draftTracking, setDraftTracking] = useState('');
  const [savingOrder, setSavingOrder] = useState(false);

  // Catalog editing state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodTagline, setProdTagline] = useState('');
  const [prodPrice, setProdPrice] = useState('');
  const [prodTag, setProdTag] = useState('');
  const [prodInStock, setProdInStock] = useState(true);
  const [savingProduct, setSavingProduct] = useState(false);

  // Shipping adding state (Free Shipping default = 0)
  const [shipName, setShipName] = useState('');
  const [shipCarrier, setShipCarrier] = useState('');
  const [shipEta, setShipEta] = useState('');
  const [shipPrice, setShipPrice] = useState('0');
  const [shipFreeOver, setShipFreeOver] = useState('0');
  const [savingShip, setSavingShip] = useState(false);

  // WhatsApp, UPI ID & Social Handle settings
  const [whatsappInput, setWhatsappInput] = useState(contactConfig.whatsappNumber);
  const [socialHandleInput, setSocialHandleInput] = useState(
    contactConfig.socialHandle || 'meviqueindia'
  );
  const [upiIdInput, setUpiIdInput] = useState(
    contactConfig.upiId || 'meviqueindia@upi'
  );
  const [savingContact, setSavingContact] = useState(false);

  useEffect(() => {
    setWhatsappInput(contactConfig.whatsappNumber);
    setSocialHandleInput(contactConfig.socialHandle || 'meviqueindia');
    setUpiIdInput(contactConfig.upiId || 'meviqueindia@upi');
  }, [contactConfig.whatsappNumber, contactConfig.socialHandle, contactConfig.upiId]);

  // Live store analytics computed from Firestore orders
  const analytics = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const paidRevenue = activeOrders
      .filter((o) => o.paymentStatus === 'paid')
      .reduce((s, o) => s + o.total, 0);
    const pendingCount = orders.filter(
      (o) => o.status === 'pending' || o.status === 'packed'
    ).length;
    const deliveredCount = orders.filter((o) => o.status === 'delivered').length;
    const avgOrder = activeOrders.length > 0 ? totalRevenue / activeOrders.length : 0;

    // Top products breakdown
    const productMap: Record<string, { name: string; units: number; revenue: number }> = {};
    activeOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (!productMap[item.productId]) {
          productMap[item.productId] = { name: item.name, units: 0, revenue: 0 };
        }
        productMap[item.productId].units += item.quantity;
        productMap[item.productId].revenue += item.price * item.quantity;
      });
    });
    const topProducts = Object.values(productMap).sort((a, b) => b.revenue - a.revenue);

    // Shipping breakdown
    const shippingMap: Record<string, { name: string; count: number }> = {};
    activeOrders.forEach((order) => {
      if (!shippingMap[order.shippingMethodName]) {
        shippingMap[order.shippingMethodName] = {
          name: order.shippingMethodName,
          count: 0,
        };
      }
      shippingMap[order.shippingMethodName].count += 1;
    });
    const shippingBreakdown = Object.values(shippingMap).sort(
      (a, b) => b.count - a.count
    );

    return {
      totalRevenue,
      paidRevenue,
      totalOrders: orders.length,
      pendingCount,
      deliveredCount,
      avgOrder,
      topProducts,
      shippingBreakdown,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const startEditOrder = (order: OrderReceipt) => {
    setEditingOrderId(order.id);
    setDraftStatus(order.status);
    setDraftPaymentStatus(order.paymentStatus);
    setDraftTracking(order.trackingNumber ?? '');
  };

  const handleSaveOrder = async (orderId: string) => {
    setSavingOrder(true);
    setFeedback('');
    try {
      await updateOrderFulfillment(orderId, {
        status: draftStatus,
        paymentStatus: draftPaymentStatus,
        trackingNumber: draftTracking,
      });
      setEditingOrderId(null);
      await onRefreshOrders();
      setFeedback('Order fulfillment & invoice updated.');
    } catch {
      setFeedback('Failed to update order.');
    } finally {
      setSavingOrder(false);
    }
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdTagline(p.tagline);
    setProdPrice(String(p.price));
    setProdTag(p.featuredTag ?? '');
    setProdInStock(p.inStock !== false);
  };

  const handleSaveProduct = async (productId: string) => {
    setSavingProduct(true);
    setFeedback('');
    try {
      await saveCatalogOverride({
        productId,
        name: prodName,
        tagline: prodTagline,
        price: Number(prodPrice) || 0,
        featuredTag: prodTag,
        inStock: prodInStock,
      });
      setEditingProductId(null);
      await onRefreshCatalog();
      setFeedback('Storefront product updated live.');
    } catch {
      setFeedback('Could not save product update.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleAddShipping = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipName.trim() || !shipCarrier.trim() || !shipEta.trim()) return;
    setSavingShip(true);
    setFeedback('');
    try {
      const id = `${shipName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
      await saveShippingMethod({
        id,
        name: shipName.trim(),
        carrier: shipCarrier.trim(),
        eta: shipEta.trim(),
        price: Number(shipPrice) || 0,
        freeThreshold: Number(shipFreeOver) || 0,
        active: true,
      });
      setShipName('');
      setShipCarrier('');
      setShipEta('');
      await onRefreshShipping();
      setFeedback('New shipping method published to checkout.');
    } catch {
      setFeedback('Failed to save shipping method.');
    } finally {
      setSavingShip(false);
    }
  };

  const handleToggleShipping = async (method: ShippingMethod) => {
    setSavingShip(true);
    try {
      await saveShippingMethod({
        id: method.id,
        name: method.name,
        carrier: method.carrier,
        eta: method.eta,
        price: method.price,
        freeThreshold: method.freeThreshold,
        active: !method.active,
      });
      await onRefreshShipping();
    } finally {
      setSavingShip(false);
    }
  };

  const handleInitDefaults = async () => {
    setSavingShip(true);
    try {
      await initializeDefaultShippingMethods();
      await onRefreshShipping();
      setFeedback('Starter shipping methods saved to your store database.');
    } finally {
      setSavingShip(false);
    }
  };

  const handleDeleteShipping = async (id: string) => {
    setSavingShip(true);
    try {
      await removeShippingMethod(id);
      await onRefreshShipping();
    } finally {
      setSavingShip(false);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContact(true);
    setFeedback('');
    try {
      await saveStoreContactConfig({
        whatsappNumber: whatsappInput,
        socialHandle: socialHandleInput,
        upiId: upiIdInput,
      });
      await onRefreshContact();
      setFeedback('WhatsApp, Merchant UPI ID & @meviqueindia social settings published live.');
    } catch {
      setFeedback('Could not save WhatsApp, UPI ID & social settings.');
    } finally {
      setSavingContact(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF7F9] text-[#1A1A3A]">
      {/* Top Admin Header */}
      <header className="border-b border-[#EAD6DF] bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 py-1.5 text-xs font-medium text-[#16225B] whitespace-nowrap hover:border-[#8E1742] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Storefront</span>
            </button>
            <span className="font-display text-xl font-semibold text-[#16225B] whitespace-nowrap">
              MEVIQUE Store Manager
            </span>
          </div>

          {authReady && user && (
            <button
              type="button"
              onClick={() => signOutUser()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5CED8] px-3.5 py-1.5 text-xs font-medium text-[#543746] hover:text-[#8E1742] whitespace-nowrap cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {!authReady ? (
          <div className="rounded-2xl border border-[#EAD6DF] bg-white p-10 text-center text-sm text-[#6B4A5B]">
            Verifying session...
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F8ECF1] text-[#8E1742]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-medium text-[#16225B]">
              Store Owner Sign-In
            </h1>
            <p className="mt-2 text-sm text-[#543746]">
              Sign in with your authorized store owner Google account to access analytics, customer orders, invoices, pricing, and shipping methods.
            </p>
            <button
              type="button"
              onClick={() => signInWithGoogle().catch(() => {})}
              className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#16225B] px-5 py-3 text-sm font-medium text-white hover:bg-[#8E1742] cursor-pointer"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign in with Google</span>
            </button>
          </div>
        ) : !isAdmin ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center">
            <h1 className="font-display text-2xl font-medium text-[#16225B]">
              Owner Access Required
            </h1>
            <p className="mt-2 text-sm text-[#543746]">
              This account ({user.email}) is signed in as a customer. Please sign in with your authorized MEVIQUE owner account or return to the store.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => signInWithGoogle().catch(() => {})}
                className="min-h-[40px] rounded-lg bg-[#16225B] px-4 py-2 text-xs font-medium text-white hover:bg-[#8E1742] cursor-pointer"
              >
                Switch Account
              </button>
              <button
                type="button"
                onClick={onExitAdmin}
                className="min-h-[40px] rounded-lg border border-[#E5CED8] px-4 py-2 text-xs font-medium text-[#16225B] cursor-pointer"
              >
                Return to Store
              </button>
            </div>
          </div>
        ) : (
          <div>
            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAD6DF] pb-4">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'analytics', label: 'Store Analytics', Icon: BarChart3 },
                    { id: 'orders', label: `Orders & Invoices (${orders.length})`, Icon: ShoppingBag },
                    { id: 'catalog', label: `Products & Pricing (${products.length})`, Icon: Package },
                    { id: 'shipping', label: `Shipping Methods (${shippingMethods.length})`, Icon: Truck },
                  ] as const
                ).map((t) => {
                  const Icon = t.Icon;
                  const active = tab === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTab(t.id)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#16225B] text-white'
                          : 'bg-white border border-[#E5CED8] text-[#543746] hover:text-[#16225B]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onRefreshOrders();
                  onRefreshShipping();
                  onRefreshCatalog();
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5CED8] bg-white px-3.5 py-1.5 text-xs font-medium text-[#16225B] hover:border-[#8E1742] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sync Data</span>
              </button>
            </div>

            {feedback && (
              <div className="mt-5 rounded-lg border border-[#EAD6DF] bg-white px-4 py-2.5 text-xs font-medium text-[#16225B]">
                {feedback}
              </div>
            )}

            {/* TAB 1: ANALYTICS */}
            {tab === 'analytics' && (
              <div className="mt-8 space-y-8">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-5">
                    <p className="text-xs text-[#6B4A5B]">Gross Store Revenue</p>
                    <p className="mt-2 font-display text-3xl font-medium tabular-nums text-[#16225B]">
                      {formatCurrencyAmount(analytics.totalRevenue, 'INR', true)}
                    </p>
                    <p className="mt-1 text-xs text-[#2C6B49] tabular-nums">
                      {formatCurrencyAmount(analytics.paidRevenue, 'INR', true)} collected
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-5">
                    <p className="text-xs text-[#6B4A5B]">Total Orders</p>
                    <p className="mt-2 font-display text-3xl font-medium tabular-nums text-[#16225B]">
                      {analytics.totalOrders}
                    </p>
                    <p className="mt-1 text-xs text-[#6B4A5B] tabular-nums">
                      {analytics.deliveredCount} delivered
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-5">
                    <p className="text-xs text-[#6B4A5B]">Awaiting Dispatch</p>
                    <p className="mt-2 font-display text-3xl font-medium tabular-nums text-[#8E1742]">
                      {analytics.pendingCount}
                    </p>
                    <p className="mt-1 text-xs text-[#6B4A5B]">
                      Pending or packed orders
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-5">
                    <p className="text-xs text-[#6B4A5B]">Average Order Value</p>
                    <p className="mt-2 font-display text-3xl font-medium tabular-nums text-[#16225B]">
                      {formatCurrencyAmount(analytics.avgOrder, 'INR', true)}
                    </p>
                    <p className="mt-1 text-xs text-[#6B4A5B]">
                      Across non-cancelled orders
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-6">
                    <h2 className="font-display text-xl font-medium text-[#16225B]">
                      Top Selling Products
                    </h2>
                    {analytics.topProducts.length === 0 ? (
                      <p className="mt-4 text-sm text-[#6B4A5B]">
                        Product sales analytics will populate as customers place orders.
                      </p>
                    ) : (
                      <ul className="mt-4 divide-y divide-[#F4E6EC]">
                        {analytics.topProducts.map((tp) => (
                          <li
                            key={tp.name}
                            className="flex items-center justify-between py-3 text-sm"
                          >
                            <div>
                              <p className="font-medium text-[#16225B]">{tp.name}</p>
                              <p className="text-xs text-[#6B4A5B] tabular-nums">
                                {tp.units} unit(s) sold
                              </p>
                            </div>
                            <span className="font-semibold tabular-nums text-[#16225B]">
                              {formatCurrencyAmount(tp.revenue, 'INR', true)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-6">
                    <h2 className="font-display text-xl font-medium text-[#16225B]">
                      Shipping Method Breakdown
                    </h2>
                    {analytics.shippingBreakdown.length === 0 ? (
                      <p className="mt-4 text-sm text-[#6B4A5B]">
                        Shipping usage stats will appear here after your first order.
                      </p>
                    ) : (
                      <ul className="mt-4 divide-y divide-[#F4E6EC]">
                        {analytics.shippingBreakdown.map((sb) => (
                          <li
                            key={sb.name}
                            className="flex items-center justify-between py-3 text-sm"
                          >
                            <span className="font-medium text-[#16225B]">{sb.name}</span>
                            <span className="text-xs font-semibold tabular-nums text-[#8E1742]">
                              {sb.count} order(s)
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ORDERS & INVOICES */}
            {tab === 'orders' && (
              <div className="mt-8">
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: 'All Orders' },
                      { id: 'pending', label: 'Pending' },
                      { id: 'packed', label: 'Packed' },
                      { id: 'shipped', label: 'Shipped' },
                      { id: 'delivered', label: 'Delivered' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setStatusFilter(f.id)}
                      className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                        statusFilter === f.id
                          ? 'bg-[#8E1742] text-white'
                          : 'border border-[#E5CED8] bg-white text-[#543746]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {loadingOrders ? (
                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center text-sm text-[#6B4A5B]">
                    Loading customer orders...
                  </div>
                ) : filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-[#EAD6DF] bg-white p-8 text-center text-sm text-[#6B4A5B]">
                    No orders match this status filter yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredOrders.map((order) => {
                      const isEditing = editingOrderId === order.id;
                      return (
                        <div
                          key={order.id}
                          className="rounded-2xl border border-[#EAD6DF] bg-white p-5 md:p-6"
                        >
                          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                            <div>
                              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B4A5B]">
                                <span className="font-semibold text-[#16225B]">
                                  {order.orderNumber}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{order.invoiceNumber}</span>
                                <span aria-hidden="true">·</span>
                                <span>{order.createdAtLabel}</span>
                              </div>
                              <p className="mt-1.5 text-sm font-medium text-[#16225B]">
                                {order.customerName} · {order.phone} · {order.address}, {order.city} {order.postalCode}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#543746]">
                                <StatusBadge status={order.status} />
                                <span aria-hidden="true">·</span>
                                <span>{order.shippingMethodName}</span>
                                {order.trackingNumber && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-mono text-[#16225B]">
                                      Track: {order.trackingNumber}
                                    </span>
                                  </>
                                )}
                              </div>
                              {order.status === 'cancelled' && order.cancelReason && (
                                <p className="mt-1.5 text-xs text-[#8E1742]">
                                  Cancelled{order.cancelledAtLabel ? ` (${order.cancelledAtLabel})` : ''}: {order.cancelReason}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                              <div className="mr-2 text-left md:text-right">
                                <p className="text-base font-semibold tabular-nums text-[#16225B]">
                                  {formatCurrencyAmount(
                                    order.total,
                                    resolveOrderCurrency(order.currency, order.total),
                                    true
                                  )}
                                </p>
                                <p className="text-[11px] uppercase tracking-wider text-[#6B4A5B]">
                                  {PAYMENT_METHOD_LABELS[order.paymentMethod] || order.paymentMethod} · {order.paymentStatus}
                                </p>
                                {order.paymentReference && (
                                  <p className="font-mono text-[10px] text-[#543746]">
                                    {order.paymentReference}
                                  </p>
                                )}
                              </div>

                              <button
                                type="button"
                                onClick={() => onOpenInvoice(order)}
                                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3.5 py-2 text-xs font-medium text-[#16225B] whitespace-nowrap hover:border-[#8E1742] cursor-pointer"
                              >
                                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Invoice</span>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  isEditing ? setEditingOrderId(null) : startEditOrder(order)
                                }
                                className="min-h-[38px] rounded-lg bg-[#16225B] px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap hover:bg-[#8E1742] cursor-pointer"
                              >
                                {isEditing ? 'Cancel' : 'Update Order'}
                              </button>
                            </div>
                          </div>

                          {isEditing && (
                            <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#EAD6DF] pt-4 sm:grid-cols-4">
                              <div>
                                <label className="block text-[11px] font-semibold text-[#16225B]">
                                  Order Status
                                </label>
                                <select
                                  value={draftStatus}
                                  onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-2.5 text-xs text-[#16225B]"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="packed">Packed</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-[#16225B]">
                                  Payment Status
                                </label>
                                <select
                                  value={draftPaymentStatus}
                                  onChange={(e) =>
                                    setDraftPaymentStatus(e.target.value as PaymentStatus)
                                  }
                                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-2.5 text-xs text-[#16225B]"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="paid">Paid</option>
                                  <option value="refunded">Refunded</option>
                                </select>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-[#16225B]">
                                  Courier Tracking #
                                </label>
                                <input
                                  type="text"
                                  value={draftTracking}
                                  onChange={(e) => setDraftTracking(e.target.value)}
                                  placeholder="MVQ-TRK-1042"
                                  maxLength={80}
                                  className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-2.5 text-xs text-[#16225B]"
                                />
                              </div>

                              <div className="flex items-end">
                                <button
                                  type="button"
                                  disabled={savingOrder}
                                  onClick={() => handleSaveOrder(order.id)}
                                  className="min-h-[38px] w-full rounded-lg bg-[#8E1742] px-4 text-xs font-medium text-white hover:bg-[#701033] disabled:opacity-50 cursor-pointer"
                                >
                                  {savingOrder ? 'Saving...' : 'Save Update'}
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

            {/* TAB 3: PRODUCTS & PRICING CONTROL */}
            {tab === 'catalog' && (
              <div className="mt-8 space-y-4">
                <p className="text-xs text-[#543746]">
                  Edit any product title, tagline, price, or stock status below—updates publish immediately to the live customer storefront.
                </p>

                {products.map((p) => {
                  const isEditing = editingProductId === p.id;
                  return (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-[#EAD6DF] bg-white p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-4">
                          <img
                            src={p.image}
                            alt={p.name}
                            referrerPolicy="no-referrer"
                            className="h-16 w-20 shrink-0 rounded-lg border border-[#EAD6DF] bg-white object-cover"
                          />
                          <div>
                            <p className="text-sm font-semibold text-[#16225B]">{p.name}</p>
                            <p className="mt-0.5 text-xs text-[#6B4A5B]">{p.tagline}</p>
                            <p className="mt-1 text-xs font-medium text-[#8E1742] tabular-nums">
                              {formatCurrencyAmount(p.price, 'INR', false)} · {p.inStock === false ? 'Out of Stock' : 'In Stock'}
                              {p.featuredTag ? ` · ${p.featuredTag}` : ''}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? setEditingProductId(null) : startEditProduct(p)
                          }
                          className="min-h-[38px] rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-4 py-2 text-xs font-medium text-[#16225B] whitespace-nowrap hover:border-[#8E1742] cursor-pointer"
                        >
                          {isEditing ? 'Cancel' : 'Edit Product'}
                        </button>
                      </div>

                      {isEditing && (
                        <div className="mt-5 grid grid-cols-1 gap-3 border-t border-[#EAD6DF] pt-4 sm:grid-cols-12">
                          <div className="sm:col-span-5">
                            <label className="block text-[11px] font-semibold text-[#16225B]">
                              Product Name
                            </label>
                            <input
                              type="text"
                              value={prodName}
                              maxLength={140}
                              onChange={(e) => setProdName(e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-xs text-[#16225B]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#16225B]">
                              Price (₹ INR)
                            </label>
                            <input
                              type="number"
                              min="0"
                              max="10000"
                              step="1"
                              value={prodPrice}
                              onChange={(e) => setProdPrice(e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-xs text-[#16225B]"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-[11px] font-semibold text-[#16225B]">
                              Highlight Label
                            </label>
                            <input
                              type="text"
                              value={prodTag}
                              maxLength={40}
                              placeholder="e.g. Bestseller"
                              onChange={(e) => setProdTag(e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-xs text-[#16225B]"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-[#16225B]">
                              Availability
                            </label>
                            <select
                              value={prodInStock ? 'in' : 'out'}
                              onChange={(e) => setProdInStock(e.target.value === 'in')}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-2.5 text-xs text-[#16225B]"
                            >
                              <option value="in">In Stock</option>
                              <option value="out">Out of Stock</option>
                            </select>
                          </div>

                          <div className="sm:col-span-9">
                            <label className="block text-[11px] font-semibold text-[#16225B]">
                              Tagline
                            </label>
                            <input
                              type="text"
                              value={prodTagline}
                              maxLength={240}
                              onChange={(e) => setProdTagline(e.target.value)}
                              className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-xs text-[#16225B]"
                            />
                          </div>

                          <div className="flex items-end sm:col-span-3">
                            <button
                              type="button"
                              disabled={savingProduct}
                              onClick={() => handleSaveProduct(p.id)}
                              className="min-h-[38px] w-full rounded-lg bg-[#8E1742] px-4 text-xs font-medium text-white hover:bg-[#701033] disabled:opacity-50 cursor-pointer"
                            >
                              {savingProduct ? 'Publishing...' : 'Publish Changes'}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 4: SHIPPING METHODS */}
            {tab === 'shipping' && (
              <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  {!shippingFromFirestore && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#C89B48]/50 bg-[#FFFDF8] p-4">
                      <p className="text-xs text-[#543746]">
                        Save the default shipping methods to your database to customize or toggle them anytime.
                      </p>
                      <button
                        type="button"
                        disabled={savingShip}
                        onClick={handleInitDefaults}
                        className="min-h-[36px] rounded-lg bg-[#16225B] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#8E1742] cursor-pointer"
                      >
                        Save Default Tiers
                      </button>
                    </div>
                  )}

                  {shippingMethods.map((method) => (
                    <div
                      key={method.id}
                      className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAD6DF] bg-white p-5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#16225B]">{method.name}</p>
                        <p className="mt-1 text-xs text-[#6B4A5B]">
                          {method.carrier} · {method.eta} · {method.price === 0 ? 'Free Shipping' : `Base ${formatCurrencyAmount(method.price, 'INR', false)}`}
                          {method.freeThreshold > 0
                            ? ` · Free over ${formatCurrencyAmount(method.freeThreshold, 'INR', false)}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {!method.isDefault && (
                          <>
                            <button
                              type="button"
                              disabled={savingShip}
                              onClick={() => handleToggleShipping(method)}
                              className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                                method.active
                                  ? 'border-[#2C6B49]/40 bg-[#2C6B49]/10 text-[#2C6B49]'
                                  : 'border-[#E5CED8] bg-[#F8ECF1] text-[#6B4A5B]'
                              }`}
                            >
                              {method.active ? 'Active' : 'Paused'}
                            </button>
                            <button
                              type="button"
                              disabled={savingShip}
                              onClick={() => handleDeleteShipping(method.id)}
                              aria-label={`Delete ${method.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5CED8] text-[#7B5B6B] hover:text-[#8E1742] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddShipping}
                  className="rounded-2xl border border-[#EAD6DF] bg-white p-6 lg:col-span-5"
                >
                  <h2 className="font-display text-xl font-medium text-[#16225B]">
                    Add Shipping Method
                  </h2>
                  <p className="mt-1 text-xs text-[#6B4A5B]">
                    Active methods appear automatically in customer checkout.
                  </p>

                  <div className="mt-4 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#16225B]">
                        Method Name
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={shipName}
                        onChange={(e) => setShipName(e.target.value)}
                        placeholder="Next-Day Priority Box"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#16225B]">
                        Courier / Carrier
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={shipCarrier}
                        onChange={(e) => setShipCarrier(e.target.value)}
                        placeholder="Delhivery / BlueDart"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#16225B]">
                        Estimated Delivery Window
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={60}
                        value={shipEta}
                        onChange={(e) => setShipEta(e.target.value)}
                        placeholder="1–2 business days"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#16225B]">
                          Base Fee (₹ · 0=Free)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="500"
                          step="1"
                          required
                          value={shipPrice}
                          onChange={(e) => setShipPrice(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#16225B]">
                          Free Over (₹ / 0=always free)
                        </label>
                        <input
                          type="number"
                          min="0"
                          max="5000"
                          step="1"
                          required
                          value={shipFreeOver}
                          onChange={(e) => setShipFreeOver(e.target.value)}
                          className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingShip}
                    className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#8E1742] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#701033] disabled:opacity-50 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>{savingShip ? 'Saving...' : 'Add Shipping Method'}</span>
                  </button>
                </form>

                {/* WhatsApp, UPI ID & @meviqueindia Social Handle Config */}
                <form
                  onSubmit={handleSaveContact}
                  className="rounded-2xl border border-[#EAD6DF] bg-white p-6 lg:col-span-12"
                >
                  <h2 className="font-display text-xl font-medium text-[#16225B]">
                    Merchant UPI ID, WhatsApp Business &amp; Social Media Handle
                  </h2>
                  <p className="mt-1 text-xs text-[#6B4A5B]">
                    Configure your official UPI ID for checkout payments, WhatsApp care number (with country code), and @meviqueindia social handle.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#16225B]">
                        Merchant UPI ID (for GPay/PhonePe/Paytm)
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={upiIdInput}
                        onChange={(e) => setUpiIdInput(e.target.value)}
                        placeholder="meviqueindia@upi"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 font-mono text-sm text-[#1A1A3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#16225B]">
                        WhatsApp Number (with country code)
                      </label>
                      <input
                        type="text"
                        maxLength={24}
                        value={whatsappInput}
                        onChange={(e) => setWhatsappInput(e.target.value)}
                        placeholder="+919876543210"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#16225B]">
                        Social Handle
                      </label>
                      <input
                        type="text"
                        maxLength={40}
                        value={socialHandleInput}
                        onChange={(e) => setSocialHandleInput(e.target.value)}
                        placeholder="meviqueindia"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-[#FDF7F9] px-3 text-sm text-[#1A1A3A]"
                      />
                    </div>
                    <div className="flex items-end">
                      <button
                        type="submit"
                        disabled={savingContact}
                        className="min-h-[38px] w-full rounded-lg bg-[#16225B] px-4 text-xs font-medium text-white hover:bg-[#8E1742] disabled:opacity-50 cursor-pointer"
                      >
                        {savingContact ? 'Saving...' : 'Save Store Payment & Care'}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
