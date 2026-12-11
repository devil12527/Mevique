export type ProductCategory = 'day-pads' | 'moonlight' | 'travel' | 'baby-care' | 'bundles';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';

export interface ProductVariant {
  id: string;
  label: string;
  detail: string;
  priceDelta?: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  countLabel: string;
  tagline: string;
  description: string;
  absorbency: string;
  materials: string[];
  image: string;
  imageFit?: 'cover' | 'contain';
  featuredTag?: string;
  themeTone?: 'sakura' | 'moonlight' | 'pastel';
  inStock?: boolean;
  variants: ProductVariant[];
}

export interface CatalogOverride {
  productId: string;
  name: string;
  tagline: string;
  price: number;
  featuredTag?: string;
  inStock: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  variantLabel: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface ShippingMethod {
  id: string;
  name: string;
  carrier: string;
  eta: string;
  price: number;
  freeThreshold: number;
  active: boolean;
  isDefault?: boolean;
}

export type OrderStatus = 'pending' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';
export type PaymentMethod = 'upi' | 'credit_card' | 'debit_card' | 'cod' | 'card_door';

export const ORDER_CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000;

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  upi: 'UPI (GPay / PhonePe / Paytm)',
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  cod: 'Cash on Delivery (COD)',
  card_door: 'Card at Door',
};

export interface OrderReceipt {
  id: string;
  orderNumber: string;
  invoiceNumber: string;
  customerUid: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  shippingMethodId: string;
  shippingMethodName: string;
  shippingEta: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference?: string;
  currency?: CurrencyCode;
  taxRatePct?: number;
  cgstAmount?: number;
  sgstAmount?: number;
  status: OrderStatus;
  trackingNumber?: string;
  promoCode?: string;
  giftNote?: string;
  cancelReason?: string;
  cancelledAtLabel?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  createdAtMs: number;
  createdAtLabel: string;
}

export interface StoreNotification {
  id: string;
  title: string;
  body: string;
  timeLabel: string;
  kind: 'order' | 'offer' | 'guide' | 'system';
  orderId?: string;
  sectionId?: string;
}

export interface StoreContactConfig {
  whatsappNumber: string;
  socialHandle: string;
  upiId?: string;
}
