import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, MessageCircle, X } from 'lucide-react';
import { PRODUCTS } from './data/products';
import {
  CartItem,
  CatalogOverride,
  CurrencyCode,
  OrderReceipt,
  Product,
  ProductCategory,
  ProductVariant,
  ShippingMethod,
  StoreContactConfig,
  StoreNotification,
} from './types/store';
import { ADMIN_EMAIL, auth, testConnection } from './lib/firebase';
import {
  CURRENCY_STORAGE_KEY,
  isValidCurrencyCode,
} from './lib/currency';
import {
  buildWhatsAppUrl,
  DEFAULT_CONTACT_CONFIG,
  DEFAULT_SHIPPING_METHODS,
  fetchCatalogOverrides,
  fetchOrders,
  fetchShippingMethods,
  fetchStoreContactConfig,
  mergeProductsWithOverrides,
} from './services/storeService';
import { FlowerRain, RainTheme } from './components/FlowerRain';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ProductGrid } from './components/ProductGrid';
import { ProductModal } from './components/ProductModal';
import { CycleComfortSection } from './components/CycleComfortSection';
import { SensitiveSkinBlogSection } from './components/SensitiveSkinBlogSection';
import { CustomerSupportSection } from './components/CustomerSupportSection';
import { CozyAssistant } from './components/CozyAssistant';
import { CustomerOrdersModal } from './components/CustomerOrdersModal';
import { OwnerDashboard } from './components/OwnerDashboard';
import { CartDrawer } from './components/CartDrawer';
import { InvoiceModal } from './components/InvoiceModal';
import { Footer } from './components/Footer';

const CART_STORAGE_KEY = 'mevique_cart_v1';
const READ_NOTIFS_STORAGE_KEY = 'mevique_read_notifs_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [readNotifIds, setReadNotifIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(READ_NOTIFS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [currency, setCurrency] = useState<CurrencyCode>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      return isValidCurrencyCode(saved) ? saved : 'INR';
    } catch {
      return 'INR';
    }
  });

  const [sessionAlerts, setSessionAlerts] = useState<StoreNotification[]>([]);
  const [toastAlert, setToastAlert] = useState<StoreNotification | null>(null);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [catalogOverrides, setCatalogOverrides] = useState<Record<string, CatalogOverride>>({});
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>(
    DEFAULT_SHIPPING_METHODS
  );
  const [shippingFromFirestore, setShippingFromFirestore] = useState(false);
  const [contactConfig, setContactConfig] = useState<StoreContactConfig>(
    DEFAULT_CONTACT_CONFIG
  );
  const [orders, setOrders] = useState<OrderReceipt[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(
    () => window.location.hash === '#admin'
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<OrderReceipt | null>(null);
  const [flowerRainEnabled, setFlowerRainEnabled] = useState(true);
  const [rainTheme, setRainTheme] = useState<RainTheme>('sakura');
  const [activeCategory, setActiveCategory] = useState<'all' | ProductCategory>('all');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [assistantPrompt, setAssistantPrompt] = useState<string | null>(null);

  const isAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
  );

  const liveProducts = useMemo(
    () => mergeProductsWithOverrides(PRODUCTS, catalogOverrides),
    [catalogOverrides]
  );

  const pushToastNotification = useCallback((notif: StoreNotification) => {
    setSessionAlerts((prev) => [notif, ...prev].slice(0, 8));
    setToastAlert(notif);
  }, []);

  useEffect(() => {
    if (!toastAlert) return;
    const timer = window.setTimeout(() => {
      setToastAlert(null);
    }, 3600);
    return () => window.clearTimeout(timer);
  }, [toastAlert]);

  useEffect(() => {
    const onHashChange = () => {
      setIsAdminRoute(window.location.hash === '#admin');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const overrides = await fetchCatalogOverrides();
      setCatalogOverrides(overrides);
    } catch {
      // Fall back cleanly to base catalog
    }
  }, []);

  const loadShipping = useCallback(async () => {
    try {
      const res = await fetchShippingMethods();
      setShippingMethods(res.methods);
      setShippingFromFirestore(res.fromFirestore);
    } catch {
      setShippingMethods(DEFAULT_SHIPPING_METHODS);
      setShippingFromFirestore(false);
    }
  }, []);

  const loadContact = useCallback(async () => {
    try {
      const cfg = await fetchStoreContactConfig();
      setContactConfig(cfg);
    } catch {
      setContactConfig(DEFAULT_CONTACT_CONFIG);
    }
  }, []);

  const loadOrders = useCallback(async () => {
    if (!authReady || !user) {
      setOrders([]);
      return;
    }
    setLoadingOrders(true);
    try {
      const adminFlag = Boolean(
        isAdminRoute && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL
      );
      const list = await fetchOrders(user.uid, adminFlag);
      setOrders(list);
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [authReady, user, isAdminRoute]);

  useEffect(() => {
    loadCatalog();
    loadShipping();
    loadContact();
  }, [loadCatalog, loadShipping, loadContact]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(readNotifIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [readNotifIds]);

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency);
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  const notifications = useMemo<StoreNotification[]>(() => {
    const orderAlerts: StoreNotification[] = orders.slice(0, 4).map((o) => ({
      id: `order-${o.id}-${o.status}`,
      title: `Order #${o.orderNumber} · ${o.status.toUpperCase()}`,
      body:
        o.status === 'cancelled'
          ? `Order cancelled (${o.paymentStatus}).`
          : `${o.shippingMethodName} (${o.shippingEta})${
              o.trackingNumber ? ` · Tracking: ${o.trackingNumber}` : ''
            }`,
      timeLabel: o.createdAtLabel,
      kind: 'order',
      orderId: o.id,
    }));

    const storeDefaults: StoreNotification[] = [
      {
        id: 'offer-bloom10',
        title: 'Free Shipping + 10% OFF (BLOOM10)',
        body: 'Free Shipping on every order! Apply code BLOOM10 for 10% off & pay via UPI, Credit, or Debit Card.',
        timeLabel: 'Store Offer',
        kind: 'offer',
        sectionId: 'shop',
      },
      {
        id: 'guide-sensitive-skin',
        title: 'Sensitive Skin Gynecologist Guide',
        body: 'Read doctor-informed tips on preventing pad rashes, heavy flow nights & pH care.',
        timeLabel: 'Care Blog',
        kind: 'guide',
        sectionId: 'sensitive-skin',
      },
    ];

    return [...sessionAlerts, ...orderAlerts, ...storeDefaults].slice(0, 10);
  }, [orders, sessionAlerts]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !readNotifIds.includes(n.id)).length,
    [notifications, readNotifIds]
  );

  const handleMarkNotificationsRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadNotifIds((prev) => Array.from(new Set([...prev, ...allIds])));
  };

  const handleNotificationClick = (notif: StoreNotification) => {
    setReadNotifIds((prev) =>
      prev.includes(notif.id) ? prev : [...prev, notif.id]
    );
    if (notif.kind === 'order') {
      setIsMyOrdersOpen(true);
      return;
    }
    if (notif.sectionId) {
      document.getElementById(notif.sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const addItemToCart = (
    product: Product,
    variant: ProductVariant,
    quantity: number
  ) => {
    if (product.inStock === false) return;
    const unitPrice = product.price + (variant.priceDelta ?? 0);
    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.variantId === variant.id
      );
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id && item.variantId === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId: variant.id,
          variantLabel: variant.label,
          name: product.name,
          price: unitPrice,
          image: product.image,
          quantity,
        },
      ];
    });
    pushToastNotification({
      id: `bag-${product.id}-${Date.now()}`,
      title: 'Added to Bag',
      body: `${product.name} (${variant.label}) is ready in your shopping bag.`,
      timeLabel: 'Just now',
      kind: 'system',
    });
  };

  const handleQuickAdd = (product: Product) => {
    const defaultVariant = product.variants[0];
    if (!defaultVariant) return;
    addItemToCart(product, defaultVariant, 1);
  };

  const handleAddBundle = (bundleProducts: Product[]) => {
    bundleProducts.forEach((product) => {
      const defaultVariant = product.variants[0];
      if (defaultVariant && product.inStock !== false) {
        addItemToCart(product, defaultVariant, 1);
      }
    });
    setIsCartOpen(true);
  };

  const handleUpdateQty = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  };

  const handleOrderCreated = (receipt: OrderReceipt) => {
    setOrders((prev) => [receipt, ...prev]);
    setCart([]);
    pushToastNotification({
      id: `placed-${receipt.id}`,
      title: `Order #${receipt.orderNumber} Confirmed`,
      body: `Invoice ${receipt.invoiceNumber} created. 24-hour cancellation available in Track Order.`,
      timeLabel: 'Just now',
      kind: 'order',
      orderId: receipt.id,
    });
  };

  const openAdminPortal = () => {
    window.location.hash = '#admin';
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitAdminPortal = () => {
    window.location.hash = '';
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectRainTheme = (theme: RainTheme) => {
    setRainTheme(theme);
    if (!flowerRainEnabled) {
      setFlowerRainEnabled(true);
    }
  };

  const handleOpenAssistantWithPrompt = (prompt: string) => {
    setAssistantPrompt(prompt);
    setIsAssistantOpen(true);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const socialHandle = contactConfig.socialHandle || 'meviqueindia';
  const floatingWhatsappHref = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    `Hi MEVIQUE India (@${socialHandle}), I would love help with MEVIQUE products or my order.`
  );

  if (isAdminRoute) {
    return (
      <>
        <div className={activeInvoice ? 'print:hidden' : ''}>
          <OwnerDashboard
            authReady={authReady}
            user={user}
            isAdmin={isAdmin}
            orders={orders}
            loadingOrders={loadingOrders}
            products={liveProducts}
            shippingMethods={shippingMethods}
            shippingFromFirestore={shippingFromFirestore}
            contactConfig={contactConfig}
            onExitAdmin={exitAdminPortal}
            onRefreshOrders={loadOrders}
            onRefreshShipping={loadShipping}
            onRefreshCatalog={loadCatalog}
            onRefreshContact={loadContact}
            onOpenInvoice={(order) => setActiveInvoice(order)}
          />
        </div>
        <InvoiceModal
          order={activeInvoice}
          onClose={() => setActiveInvoice(null)}
        />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#FDF7F9] text-[#1A1A3A]">
      <FlowerRain enabled={flowerRainEnabled} theme={rainTheme} />

      <div className={`relative z-10 ${activeInvoice ? 'print:hidden' : ''}`}>
        <Header
          cartCount={cartCount}
          currency={currency}
          user={user}
          isAdmin={isAdmin}
          flowerRainEnabled={flowerRainEnabled}
          rainTheme={rainTheme}
          notifications={notifications}
          unreadCount={unreadCount}
          contactConfig={contactConfig}
          onCurrencyChange={setCurrency}
          onToggleFlowerRain={() => setFlowerRainEnabled((prev) => !prev)}
          onSelectRainTheme={handleSelectRainTheme}
          onMarkNotificationsRead={handleMarkNotificationsRead}
          onNotificationClick={handleNotificationClick}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenMyOrders={() => setIsMyOrdersOpen(true)}
          onOpenOwnerPortal={openAdminPortal}
          onSelectCategory={setActiveCategory}
        />

        <main>
          <Hero onSelectCategory={setActiveCategory} />

          <ProductGrid
            products={liveProducts}
            currency={currency}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onSelectProduct={(product) => setSelectedProduct(product)}
            onQuickAdd={handleQuickAdd}
          />

          <CycleComfortSection
            products={liveProducts}
            currency={currency}
            onAddBundle={handleAddBundle}
          />

          <SensitiveSkinBlogSection
            onOpenAssistantWithPrompt={handleOpenAssistantWithPrompt}
          />

          <CustomerSupportSection
            shippingMethods={shippingMethods}
            contactConfig={contactConfig}
            onOpenMyOrders={() => setIsMyOrdersOpen(true)}
            onOpenAssistant={() => setIsAssistantOpen(true)}
            onNotifySupportSent={(ticketId) =>
              pushToastNotification({
                id: `support-${ticketId}`,
                title: `Support Ticket ${ticketId}`,
                body: 'Our customer care team received your message.',
                timeLabel: 'Just now',
                kind: 'system',
              })
            }
          />
        </main>

        <Footer
          flowerRainEnabled={flowerRainEnabled}
          rainTheme={rainTheme}
          currency={currency}
          contactConfig={contactConfig}
          onSelectRainTheme={handleSelectRainTheme}
          onCurrencyChange={setCurrency}
          onOpenMyOrders={() => setIsMyOrdersOpen(true)}
          onOpenOwnerPortal={openAdminPortal}
        />
      </div>

      {/* Live Toast Notification Banner */}
      <AnimatePresence>
        {toastAlert && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-20 right-4 z-40 flex max-w-xs items-start gap-3 rounded-2xl border border-[#F0C8D9] bg-white p-3.5 shadow-lg print:hidden"
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FCEEF3] text-[#8E1742]">
              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#16225B]">
                {toastAlert.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-[#543746]">
                {toastAlert.body}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setToastAlert(null)}
              aria-label="Dismiss notification"
              className="text-[#876576] hover:text-[#16225B] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating WhatsApp Care Quick Link (bottom-left) */}
      <motion.a
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        href={floatingWhatsappHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with MEVIQUE India on WhatsApp"
        className="fixed bottom-5 left-5 z-40 inline-flex h-11 items-center gap-2 rounded-full border border-[#BFE8CD] bg-[#1E8E49] px-3.5 text-xs font-semibold text-white shadow-lg transition-shadow hover:bg-[#17723A] hover:shadow-xl print:hidden"
      >
        <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </motion.a>

      <CozyAssistant
        isOpen={isAssistantOpen}
        pendingPrompt={assistantPrompt}
        products={liveProducts}
        shippingMethods={shippingMethods}
        cart={cart}
        currency={currency}
        contactConfig={contactConfig}
        onOpenChange={setIsAssistantOpen}
        onConsumePendingPrompt={() => setAssistantPrompt(null)}
      />

      <ProductModal
        product={selectedProduct}
        currency={currency}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addItemToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        shippingMethods={shippingMethods}
        currency={currency}
        contactConfig={contactConfig}
        user={user}
        onCurrencyChange={setCurrency}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderCreated={handleOrderCreated}
        onOpenInvoice={(receipt) => setActiveInvoice(receipt)}
        onViewAllOrders={() => setIsMyOrdersOpen(true)}
      />

      <CustomerOrdersModal
        isOpen={isMyOrdersOpen}
        authReady={authReady}
        user={user}
        orders={orders}
        loading={loadingOrders}
        onClose={() => setIsMyOrdersOpen(false)}
        onRefresh={loadOrders}
        onOpenInvoice={(order) => setActiveInvoice(order)}
      />

      <InvoiceModal
        order={activeInvoice}
        onClose={() => setActiveInvoice(null)}
      />
    </div>
  );
}
