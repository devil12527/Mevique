import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import {
  CartItem,
  CatalogOverride,
  CurrencyCode,
  OrderReceipt,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Product,
  ShippingMethod,
  StoreContactConfig,
} from '../types/store';

export const DEFAULT_CONTACT_CONFIG: StoreContactConfig = {
  whatsappNumber: '',
  socialHandle: 'meviqueindia',
  upiId: 'meviqueindia@upi',
};

export function buildWhatsAppUrl(whatsappNumber: string, text: string): string {
  const digits = whatsappNumber.replace(/[^0-9]/g, '');
  if (digits.length >= 8) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  return `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
}

export const DEFAULT_SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'free-standard-india',
    name: 'Free Discreet Standard Shipping',
    carrier: 'MEVIQUE India Ground',
    eta: '3–5 business days',
    price: 0,
    freeThreshold: 0,
    active: true,
    isDefault: true,
  },
  {
    id: 'free-express-blossom',
    name: 'Free Express Blossom Delivery',
    carrier: 'Delhivery / BlueDart Air',
    eta: '1–2 business days',
    price: 0,
    freeThreshold: 0,
    active: true,
    isDefault: true,
  },
];

export function computeShippingCost(
  method: ShippingMethod,
  subtotalAfterDiscount: number
): number {
  if (subtotalAfterDiscount <= 0) return 0;
  if (method.freeThreshold > 0 && subtotalAfterDiscount >= method.freeThreshold) {
    return 0;
  }
  return method.price;
}

export async function fetchCatalogOverrides(): Promise<Record<string, CatalogOverride>> {
  const path = 'catalog';
  try {
    const q = query(collection(db, path), limit(50));
    const snapshot = await getDocs(q);
    const map: Record<string, CatalogOverride> = {};
    snapshot.docs.forEach((d) => {
      const data = d.data();
      map[d.id] = {
        productId: d.id,
        name: String(data.name ?? ''),
        tagline: String(data.tagline ?? ''),
        price: Number(data.price ?? 0),
        featuredTag: data.featuredTag ? String(data.featuredTag) : undefined,
        inStock: data.inStock !== false,
      };
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveCatalogOverride(override: CatalogOverride): Promise<void> {
  const safeId = override.productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 80);
  const path = `catalog/${safeId}`;
  const payload: Record<string, unknown> = {
    name: override.name.trim().slice(0, 140),
    tagline: override.tagline.trim().slice(0, 240),
    price: Math.max(0, Math.min(10000, Number(override.price) || 0)),
    inStock: Boolean(override.inStock),
    updatedAt: serverTimestamp(),
  };
  if (override.featuredTag !== undefined) {
    payload.featuredTag = override.featuredTag.trim().slice(0, 40);
  }
  try {
    await setDoc(doc(db, 'catalog', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function mergeProductsWithOverrides(
  baseProducts: Product[],
  overrides: Record<string, CatalogOverride>
): Product[] {
  return baseProducts.map((p) => {
    const ov = overrides[p.id];
    if (!ov) return { ...p, inStock: true };
    return {
      ...p,
      name: ov.name || p.name,
      tagline: ov.tagline || p.tagline,
      price: typeof ov.price === 'number' ? ov.price : p.price,
      featuredTag: ov.featuredTag !== undefined ? ov.featuredTag || undefined : p.featuredTag,
      inStock: ov.inStock,
    };
  });
}

export async function fetchShippingMethods(): Promise<{
  methods: ShippingMethod[];
  fromFirestore: boolean;
}> {
  const path = 'shippingMethods';
  try {
    const q = query(collection(db, path), limit(25));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return { methods: DEFAULT_SHIPPING_METHODS, fromFirestore: false };
    }
    const methods: ShippingMethod[] = snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name ?? ''),
        carrier: String(data.carrier ?? ''),
        eta: String(data.eta ?? ''),
        price: Number(data.price ?? 0),
        freeThreshold: Number(data.freeThreshold ?? 0),
        active: Boolean(data.active ?? true),
      };
    });
    return {
      methods: methods.sort((a, b) => a.price - b.price),
      fromFirestore: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveShippingMethod(
  method: Omit<ShippingMethod, 'isDefault'>
): Promise<void> {
  const safeId = method.id
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .slice(0, 60);
  const path = `shippingMethods/${safeId}`;
  try {
    await setDoc(doc(db, 'shippingMethods', safeId), {
      name: method.name.trim().slice(0, 80),
      carrier: method.carrier.trim().slice(0, 60),
      eta: method.eta.trim().slice(0, 60),
      price: Math.max(0, Math.min(500, Number(method.price) || 0)),
      freeThreshold: Math.max(0, Math.min(5000, Number(method.freeThreshold) || 0)),
      active: Boolean(method.active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function initializeDefaultShippingMethods(): Promise<void> {
  for (const m of DEFAULT_SHIPPING_METHODS) {
    await saveShippingMethod(m);
  }
}

export async function removeShippingMethod(methodId: string): Promise<void> {
  const path = `shippingMethods/${methodId}`;
  try {
    await deleteDoc(doc(db, 'shippingMethods', methodId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface CreateOrderInput {
  customerUid: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  shippingMethod: ShippingMethod;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  currency: CurrencyCode;
  taxRatePct: number;
  cgstAmount: number;
  sgstAmount: number;
  promoCode?: string;
  giftNote?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
}

export async function createOrder(input: CreateOrderInput): Promise<OrderReceipt> {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  const orderNumber = `MVQ-${randomDigits}`;
  const invoiceNumber = `INV-MVQ-${randomDigits}`;
  const orderId = `ord_${randomDigits}_${Date.now()}`;
  const path = `orders/${orderId}`;

  const boundedItems: CartItem[] = input.items.slice(0, 20).map((item) => ({
    productId: String(item.productId).slice(0, 80),
    variantId: String(item.variantId).slice(0, 80),
    variantLabel: String(item.variantLabel).slice(0, 100),
    name: String(item.name).slice(0, 140),
    price: Number(Number(item.price).toFixed(2)),
    image: String(item.image).slice(0, 300),
    quantity: Math.max(1, Math.min(50, Math.round(item.quantity))),
  }));

  const safeShippingId = input.shippingMethod.id
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 64);

  const payload: Record<string, unknown> = {
    orderNumber,
    invoiceNumber,
    customerUid: input.customerUid.slice(0, 128),
    customerName: input.customerName.trim().slice(0, 120),
    email: input.email.trim().slice(0, 160),
    phone: input.phone.trim().slice(0, 30),
    address: input.address.trim().slice(0, 240),
    city: input.city.trim().slice(0, 80),
    postalCode: input.postalCode.trim().slice(0, 20),
    shippingMethodId: safeShippingId,
    shippingMethodName: input.shippingMethod.name.trim().slice(0, 80),
    shippingEta: input.shippingMethod.eta.trim().slice(0, 60),
    paymentMethod: input.paymentMethod,
    paymentStatus: 'pending',
    currency: input.currency,
    taxRatePct: Number(input.taxRatePct.toFixed(2)),
    cgstAmount: Number(input.cgstAmount.toFixed(2)),
    sgstAmount: Number(input.sgstAmount.toFixed(2)),
    status: 'pending',
    items: boundedItems,
    subtotal: Number(input.subtotal.toFixed(2)),
    discount: Number(input.discount.toFixed(2)),
    shippingCost: Number(input.shippingCost.toFixed(2)),
    taxAmount: Number(input.taxAmount.toFixed(2)),
    total: Number(input.total.toFixed(2)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.paymentReference?.trim()) {
    payload.paymentReference = input.paymentReference.trim().slice(0, 80);
  }
  if (input.promoCode?.trim()) {
    payload.promoCode = input.promoCode.trim().toUpperCase().slice(0, 32);
  }
  if (input.giftNote?.trim()) {
    payload.giftNote = input.giftNote.trim().slice(0, 300);
  }

  try {
    await setDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return {
    id: orderId,
    orderNumber,
    invoiceNumber,
    customerUid: input.customerUid,
    customerName: String(payload.customerName),
    email: String(payload.email),
    phone: String(payload.phone),
    address: String(payload.address),
    city: String(payload.city),
    postalCode: String(payload.postalCode),
    shippingMethodId: safeShippingId,
    shippingMethodName: String(payload.shippingMethodName),
    shippingEta: String(payload.shippingEta),
    paymentMethod: input.paymentMethod,
    paymentStatus: 'pending',
    paymentReference: payload.paymentReference as string | undefined,
    currency: input.currency,
    taxRatePct: Number(payload.taxRatePct),
    cgstAmount: Number(payload.cgstAmount),
    sgstAmount: Number(payload.sgstAmount),
    status: 'pending',
    promoCode: payload.promoCode as string | undefined,
    giftNote: payload.giftNote as string | undefined,
    items: boundedItems,
    subtotal: Number(payload.subtotal),
    discount: Number(payload.discount),
    shippingCost: Number(payload.shippingCost),
    taxAmount: Number(payload.taxAmount),
    total: Number(payload.total),
    createdAtMs: Date.now(),
    createdAtLabel: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
  };
}

function mapDocToOrder(id: string, data: Record<string, unknown>): OrderReceipt {
  let createdAtMs = Date.now();
  let createdAtLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const ts = data.createdAt;
  if (ts instanceof Timestamp) {
    createdAtMs = ts.toMillis();
    createdAtLabel = ts.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  let cancelledAtLabel: string | undefined;
  const cancelTs = data.cancelledAt;
  if (cancelTs instanceof Timestamp) {
    cancelledAtLabel = cancelTs.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return {
    id,
    orderNumber: String(data.orderNumber ?? ''),
    invoiceNumber: String(data.invoiceNumber ?? ''),
    customerUid: String(data.customerUid ?? ''),
    customerName: String(data.customerName ?? ''),
    email: String(data.email ?? ''),
    phone: String(data.phone ?? ''),
    address: String(data.address ?? ''),
    city: String(data.city ?? ''),
    postalCode: String(data.postalCode ?? ''),
    shippingMethodId: String(data.shippingMethodId ?? ''),
    shippingMethodName: String(data.shippingMethodName ?? ''),
    shippingEta: String(data.shippingEta ?? ''),
    paymentMethod: (data.paymentMethod as PaymentMethod) || 'upi',
    paymentStatus: (data.paymentStatus as PaymentStatus) || 'pending',
    paymentReference: data.paymentReference ? String(data.paymentReference) : undefined,
    currency: data.currency ? (String(data.currency) as CurrencyCode) : undefined,
    taxRatePct: typeof data.taxRatePct === 'number' ? Number(data.taxRatePct) : undefined,
    cgstAmount: typeof data.cgstAmount === 'number' ? Number(data.cgstAmount) : undefined,
    sgstAmount: typeof data.sgstAmount === 'number' ? Number(data.sgstAmount) : undefined,
    status: (data.status as OrderStatus) || 'pending',
    trackingNumber: data.trackingNumber ? String(data.trackingNumber) : undefined,
    promoCode: data.promoCode ? String(data.promoCode) : undefined,
    giftNote: data.giftNote ? String(data.giftNote) : undefined,
    cancelReason: data.cancelReason ? String(data.cancelReason) : undefined,
    cancelledAtLabel,
    items: Array.isArray(data.items) ? (data.items as CartItem[]) : [],
    subtotal: Number(data.subtotal ?? 0),
    discount: Number(data.discount ?? 0),
    shippingCost: Number(data.shippingCost ?? 0),
    taxAmount: Number(data.taxAmount ?? 0),
    total: Number(data.total ?? 0),
    createdAtMs,
    createdAtLabel,
  };
}

export async function fetchOrders(
  uid: string,
  isAdmin: boolean
): Promise<OrderReceipt[]> {
  const path = 'orders';
  try {
    const q = isAdmin
      ? query(collection(db, path), orderBy('createdAt', 'desc'), limit(50))
      : query(collection(db, path), where('customerUid', '==', uid), limit(25));
    const snapshot = await getDocs(q);
    const docs = snapshot.docs.map((d) => {
      const raw = d.data() as Record<string, unknown>;
      const ts = raw.createdAt instanceof Timestamp ? raw.createdAt.toMillis() : 0;
      return { order: mapDocToOrder(d.id, raw), ts };
    });
    docs.sort((a, b) => b.ts - a.ts);
    return docs.map((entry) => entry.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderFulfillment(
  orderId: string,
  updates: {
    status: OrderStatus;
    paymentStatus: PaymentStatus;
    trackingNumber?: string;
  }
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    const payload: Record<string, unknown> = {
      status: updates.status,
      paymentStatus: updates.paymentStatus,
      updatedAt: serverTimestamp(),
    };
    if (updates.trackingNumber !== undefined) {
      payload.trackingNumber = updates.trackingNumber.trim().slice(0, 80);
    }
    await updateDoc(doc(db, 'orders', orderId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function cancelCustomerOrder(
  orderId: string,
  currentPaymentStatus: PaymentStatus,
  cancelReason: string
): Promise<void> {
  const path = `orders/${orderId}`;
  const nextPaymentStatus: PaymentStatus =
    currentPaymentStatus === 'paid' ? 'refunded' : currentPaymentStatus;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status: 'cancelled',
      paymentStatus: nextPaymentStatus,
      cancelReason:
        cancelReason.trim().slice(0, 200) ||
        'Cancelled by customer within 24 hours',
      cancelledAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchStoreContactConfig(): Promise<StoreContactConfig> {
  const path = 'storeConfig/public';
  try {
    const snap = await getDoc(doc(db, 'storeConfig', 'public'));
    if (!snap.exists()) return DEFAULT_CONTACT_CONFIG;
    const data = snap.data();
    return {
      whatsappNumber: String(data.whatsappNumber ?? ''),
      socialHandle: String(data.socialHandle || 'meviqueindia'),
      upiId: String(data.upiId || 'meviqueindia@upi'),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreContactConfig(
  config: StoreContactConfig
): Promise<void> {
  const path = 'storeConfig/public';
  const cleanHandle =
    config.socialHandle.replace(/^@+/, '').trim().slice(0, 40) || 'meviqueindia';
  const cleanPhone = config.whatsappNumber.replace(/[^0-9+]/g, '').slice(0, 24);
  const cleanUpi = (config.upiId || 'meviqueindia@upi').trim().slice(0, 80);
  try {
    await setDoc(doc(db, 'storeConfig', 'public'), {
      whatsappNumber: cleanPhone,
      socialHandle: cleanHandle,
      upiId: cleanUpi,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
