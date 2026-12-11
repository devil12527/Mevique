import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  FileText,
  Lock,
  LogIn,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  CartItem,
  CurrencyCode,
  OrderReceipt,
  PAYMENT_METHOD_LABELS,
  PaymentMethod,
  ShippingMethod,
  StoreContactConfig,
} from '../types/store';
import { createOrder } from '../services/storeService';
import { signInWithGoogle } from '../lib/firebase';
import {
  CURRENCY_LIST,
  convertFromInr,
  formatCurrencyAmount,
} from '../lib/currency';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  shippingMethods: ShippingMethod[];
  currency: CurrencyCode;
  contactConfig: StoreContactConfig;
  user: User | null;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onOrderCreated: (receipt: OrderReceipt) => void;
  onOpenInvoice: (receipt: OrderReceipt) => void;
  onViewAllOrders: () => void;
}

const GST_RATE_PCT = 5;
const CGST_RATE = 0.025;
const SGST_RATE = 0.025;

type ActivePaymentTab = 'upi' | 'credit_card' | 'debit_card';

function detectCardBrand(digits: string): string {
  if (/^4/.test(digits)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(digits)) return 'Mastercard';
  if (/^(60|65|81|82|508)/.test(digits)) return 'RuPay';
  if (/^3[47]/.test(digits)) return 'Amex';
  return 'Card';
}

function formatCardNumberInput(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
}

function formatExpiryInput(val: string): string {
  const digits = val.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidExpiry(exp: string): boolean {
  const match = exp.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  shippingMethods,
  currency,
  contactConfig,
  user,
  onCurrencyChange,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onOrderCreated,
  onOpenInvoice,
  onViewAllOrders,
}) => {
  const activeShippingMethods = shippingMethods.filter((m) => m.active);
  const defaultMethod = activeShippingMethods[0] ?? shippingMethods[0];

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [giftNote, setGiftNote] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [selectedShippingId, setSelectedShippingId] = useState<string>(
    defaultMethod?.id ?? ''
  );

  const [paymentMethod, setPaymentMethod] = useState<ActivePaymentTab>('upi');
  const [upiRef, setUpiRef] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [latestOrder, setLatestOrder] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
      setCardHolder((prev) => prev || user.displayName || '');
    }
  }, [user]);

  useEffect(() => {
    if (
      activeShippingMethods.length > 0 &&
      !activeShippingMethods.some((m) => m.id === selectedShippingId)
    ) {
      setSelectedShippingId(activeShippingMethods[0].id);
    }
  }, [activeShippingMethods, selectedShippingId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && items.length > 0) {
      setStep('bag');
    }
  }, [isOpen, items.length, step]);

  if (!isOpen) return null;

  const merchantUpiId = contactConfig.upiId?.trim() || 'meviqueindia@upi';

  // Convert line item unit prices cleanly into the customer's selected currency
  const itemsInCurrency: CartItem[] = items.map((item) => ({
    ...item,
    price: convertFromInr(item.price, currency),
  }));

  const subtotal = Number(
    itemsInCurrency
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
      .toFixed(2)
  );

  const rawDiscount =
    appliedPromo === 'BLOOM10'
      ? Number((subtotal * 0.1).toFixed(2))
      : appliedPromo === 'MEVIQUE100'
      ? Math.min(convertFromInr(100, currency), subtotal)
      : appliedPromo === 'MEVIQUE5'
      ? Math.min(convertFromInr(50, currency), subtotal)
      : 0;
  const discount = Number(rawDiscount.toFixed(2));
  const discountedSubtotal = Math.max(
    0,
    Number((subtotal - discount).toFixed(2))
  );

  // INR equivalent for UPI deep link (UPI apps expect INR)
  const subtotalInr = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountInr =
    appliedPromo === 'BLOOM10'
      ? subtotalInr * 0.1
      : appliedPromo === 'MEVIQUE100'
      ? Math.min(100, subtotalInr)
      : appliedPromo === 'MEVIQUE5'
      ? Math.min(50, subtotalInr)
      : 0;
  const taxableInr = Math.max(0, subtotalInr - discountInr);
  const grandTotalInr = Number((taxableInr * (1 + GST_RATE_PCT / 100)).toFixed(2));

  // Shipping is ALWAYS FREE as requested
  const shippingCost = 0;

  // GST 5% = 2.5% CGST + 2.5% SGST on taxable value
  const cgstAmount = Number((discountedSubtotal * CGST_RATE).toFixed(2));
  const sgstAmount = Number((discountedSubtotal * SGST_RATE).toFixed(2));
  const taxAmount = Number((cgstAmount + sgstAmount).toFixed(2));
  const grandTotal = Number(
    (discountedSubtotal + shippingCost + taxAmount).toFixed(2)
  );

  const selectedMethod =
    activeShippingMethods.find((m) => m.id === selectedShippingId) ??
    defaultMethod;

  const fmt = (val: number) => formatCurrencyAmount(val, currency, true);

  const upiPayHref = `upi://pay?pa=${encodeURIComponent(
    merchantUpiId
  )}&pn=${encodeURIComponent('MEVIQUE Care')}&am=${grandTotalInr.toFixed(
    2
  )}&cu=INR&tn=${encodeURIComponent('MEVIQUE Order Payment')}`;

  const handleCopyUpi = () => {
    navigator.clipboard?.writeText(merchantUpiId).catch(() => {});
    setCopiedUpi(true);
    window.setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === 'BLOOM10') {
      setAppliedPromo('BLOOM10');
      setPromoMsg('10% botanical discount applied to your bag.');
    } else if (code === 'MEVIQUE100') {
      setAppliedPromo('MEVIQUE100');
      setPromoMsg(
        `${formatCurrencyAmount(
          convertFromInr(100, currency),
          currency,
          false
        )} welcome discount applied.`
      );
    } else if (code === 'MEVIQUE5') {
      setAppliedPromo('MEVIQUE5');
      setPromoMsg(
        `${formatCurrencyAmount(
          convertFromInr(50, currency),
          currency,
          false
        )} care discount applied.`
      );
    } else {
      setAppliedPromo('');
      setPromoMsg('Try BLOOM10 (10% off) or MEVIQUE100 (₹100 off).');
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setErrorMsg('');
      await signInWithGoogle();
    } catch {
      setErrorMsg(
        'Sign-in was cancelled or blocked. Please allow popup sign-in.'
      );
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrorMsg(
        'Please sign in with Google first so we can securely save your order & GST invoice.'
      );
      return;
    }
    if (!selectedMethod) {
      setErrorMsg('Please choose a free shipping option.');
      return;
    }
    if (
      customerName.trim().length < 2 ||
      email.trim().length < 5 ||
      phone.trim().length < 6 ||
      address.trim().length < 4 ||
      city.trim().length < 2 ||
      postalCode.trim().length < 3
    ) {
      setErrorMsg(
        'Please complete all required delivery address and contact fields.'
      );
      return;
    }

    let safePaymentReference = '';
    if (paymentMethod === 'upi') {
      const cleanUpi = upiRef.trim();
      if (cleanUpi.length < 5) {
        setErrorMsg(
          'Please enter your UPI ID (e.g. name@okaxis) or 12-digit UPI UTR reference number.'
        );
        return;
      }
      safePaymentReference = `UPI · ${cleanUpi.slice(0, 60)}`;
    } else {
      const digits = cardNumber.replace(/\D/g, '');
      const cvvDigits = cardCvv.replace(/\D/g, '');
      if (cardHolder.trim().length < 2) {
        setErrorMsg('Please enter the cardholder name.');
        return;
      }
      if (digits.length < 13 || digits.length > 19) {
        setErrorMsg('Please enter a valid 13 to 19 digit card number.');
        return;
      }
      if (!isValidExpiry(cardExpiry)) {
        setErrorMsg('Please enter a valid future expiry date (MM/YY).');
        return;
      }
      if (cvvDigits.length < 3 || cvvDigits.length > 4) {
        setErrorMsg('Please enter a valid 3 or 4 digit CVV.');
        return;
      }
      const brand = detectCardBrand(digits);
      const last4 = digits.slice(-4);
      safePaymentReference = `${brand} ${
        paymentMethod === 'credit_card' ? 'Credit' : 'Debit'
      } •••• ${last4}`;
    }

    setErrorMsg('');
    setSubmitting(true);
    try {
      const receipt = await createOrder({
        customerUid: user.uid,
        customerName,
        email,
        phone,
        address,
        city,
        postalCode,
        shippingMethod: selectedMethod,
        paymentMethod: paymentMethod as PaymentMethod,
        paymentReference: safePaymentReference,
        currency,
        taxRatePct: GST_RATE_PCT,
        cgstAmount,
        sgstAmount,
        promoCode: appliedPromo || undefined,
        giftNote: giftNote || undefined,
        items: itemsInCurrency,
        subtotal,
        discount,
        shippingCost: 0,
        taxAmount,
        total: grandTotal,
      });
      setCardNumber('');
      setCardCvv('');
      setCardExpiry('');
      setUpiRef('');
      setLatestOrder(receipt);
      onOrderCreated(receipt);
      setStep('confirmed');
    } catch {
      setErrorMsg(
        'Unable to place order right now. Please verify your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetToBag = () => {
    setStep('bag');
    setLatestOrder(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      className="fixed inset-0 z-50 flex justify-end bg-[#16225B]/40 backdrop-blur-xs print:hidden"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-[#EAD6DF] bg-[#FDF7F9] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#EAD6DF] px-5 py-4">
          <div className="flex items-center gap-2">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to bag"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#543746] hover:bg-[#F8ECF1] hover:text-[#16225B] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-xl font-medium text-[#16225B]">
              {step === 'bag' && 'Your MEVIQUE Bag'}
              {step === 'checkout' && 'Payment & Checkout'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {step !== 'confirmed' && (
              <select
                aria-label="Select checkout currency"
                value={currency}
                onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                className="rounded-lg border border-[#E5CED8] bg-white px-2 py-1 text-[11px] font-semibold text-[#16225B] focus:border-[#8E1742] focus:outline-none cursor-pointer"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.shortLabel}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close bag drawer"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#543746] hover:bg-[#F8ECF1] hover:text-[#16225B] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Step 1: Bag Contents */}
        {step === 'bag' && (
          <>
            <div className="border-b border-[#EAD6DF] bg-[#EEF9F1] px-6 py-2.5">
              <p className="flex items-center gap-2 text-xs font-medium text-[#1D7440]">
                <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>
                  FREE Discreet Shipping on all orders · 5% GST Invoice + 24h Cancel
                </span>
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {itemsInCurrency.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F8ECF1] text-[#8E1742]">
                    <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <p className="mt-4 font-display text-xl text-[#16225B]">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#6B4A5B]">
                    Add MEVIQUE XL day pads, Moonlight Care XXL night pads, or Mevo+ Soft diapers to begin.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 min-h-[42px] rounded-lg bg-[#8E1742] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#701033] cursor-pointer"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <ul className="divide-y divide-[#EAD6DF]">
                    {itemsInCurrency.map((item) => (
                      <li
                        key={`${item.productId}-${item.variantId}`}
                        className="flex gap-4 py-4 first:pt-0"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-20 w-24 shrink-0 rounded-lg border border-[#EAD6DF] bg-white object-cover"
                        />
                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-[#16225B]">
                                {item.name}
                              </h3>
                              <p className="mt-0.5 text-xs text-[#6B4A5B]">
                                {item.variantLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                onRemoveItem(item.productId, item.variantId)
                              }
                              aria-label={`Remove ${item.name}`}
                              className="p-1 text-[#967787] hover:text-[#8E1742] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="inline-flex items-center rounded-md border border-[#E5CED8] bg-white">
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQty(item.productId, item.variantId, -1)
                                }
                                aria-label="Decrease item quantity"
                                className="inline-flex h-7 w-7 items-center justify-center text-[#543746] hover:text-[#16225B] cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-6 text-center text-xs font-medium tabular-nums text-[#16225B]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  onUpdateQty(item.productId, item.variantId, 1)
                                }
                                aria-label="Increase item quantity"
                                className="inline-flex h-7 w-7 items-center justify-center text-[#543746] hover:text-[#16225B] cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <span className="text-sm font-semibold tabular-nums text-[#16225B]">
                              {fmt(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code */}
                  <div className="border-t border-[#EAD6DF] pt-4">
                    <label
                      htmlFor="mevique-promo"
                      className="block text-xs font-semibold text-[#16225B]"
                    >
                      Promo Code (BLOOM10 or MEVIQUE100)
                    </label>
                    <div className="mt-2 flex gap-2">
                      <input
                        id="mevique-promo"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="BLOOM10"
                        className="min-h-[38px] flex-1 rounded-lg border border-[#E5CED8] bg-white px-3 text-xs uppercase text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="min-h-[38px] rounded-lg border border-[#16225B] px-3.5 text-xs font-medium text-[#16225B] hover:bg-[#16225B] hover:text-white cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoMsg && (
                      <p className="mt-1.5 text-[11px] text-[#6B4A5B]">{promoMsg}</p>
                    )}
                  </div>

                  {/* Gift Note */}
                  <div className="border-t border-[#EAD6DF] pt-4">
                    <label
                      htmlFor="mevique-gift-note"
                      className="block text-xs font-semibold text-[#16225B]"
                    >
                      Complimentary blossom care card note (optional)
                    </label>
                    <textarea
                      id="mevique-gift-note"
                      rows={2}
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Write a warm note for yourself or someone special..."
                      className="mt-2 w-full rounded-lg border border-[#E5CED8] bg-white px-3 py-2 text-xs text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {itemsInCurrency.length > 0 && (
              <div className="border-t border-[#EAD6DF] bg-white px-6 py-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#543746]">
                    <span>Taxable Subtotal</span>
                    <span className="tabular-nums">{fmt(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#2C6B49]">
                      <span>Discount ({appliedPromo})</span>
                      <span className="tabular-nums">-{fmt(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-xs text-[#543746]">
                    <span>CGST (2.5%) + SGST (2.5%)</span>
                    <span className="tabular-nums">{fmt(taxAmount)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-[#1D7440]">
                    <span>Shipping</span>
                    <span className="font-semibold">FREE</span>
                  </div>
                  <div className="flex justify-between border-t border-[#F4E6EC] pt-2.5 text-base font-semibold text-[#16225B]">
                    <span>Total ({currency})</span>
                    <span className="tabular-nums">{fmt(grandTotal)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="mt-4 min-h-[44px] w-full rounded-lg bg-[#8E1742] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#701033] cursor-pointer"
                >
                  Proceed to UPI / Card Checkout
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Full Checkout with UPI, Credit Card, Debit Card */}
        {step === 'checkout' && (
          <form
            onSubmit={handleCheckoutSubmit}
            className="flex flex-1 flex-col overflow-y-auto"
          >
            <div className="flex-1 space-y-4 px-6 py-5">
              {!user ? (
                <div className="rounded-xl border border-[#C89B48]/50 bg-[#FFFDF8] p-4">
                  <p className="text-xs font-semibold text-[#16225B]">
                    Sign in to save your order &amp; GST tax invoice
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#543746]">
                    Your bag stays intact. Signing in lets you track delivery status, cancel within 24 hours, and download your official GST invoice anytime.
                  </p>
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    className="mt-3 inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#16225B] px-4 py-2 text-xs font-medium text-white hover:bg-[#8E1742] cursor-pointer"
                  >
                    <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign in with Google</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg border border-[#EAD6DF] bg-white px-3.5 py-2 text-xs text-[#543746]">
                  <span>
                    Signed in as{' '}
                    <strong className="text-[#16225B]">{user.email}</strong>
                  </span>
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#8E1742]/30 bg-[#8E1742]/10 px-3.5 py-2.5 text-xs font-medium text-[#8E1742]"
                >
                  {errorMsg}
                </div>
              )}

              {/* Free Shipping Picker */}
              <div>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#16225B]">
                  <Truck className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                  <span>Delivery Speed (Free Shipping on all orders)</span>
                </span>
                <div className="mt-2 space-y-2">
                  {activeShippingMethods.map((method) => {
                    const isSelected = method.id === selectedMethod?.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setSelectedShippingId(method.id)}
                        className={`flex w-full items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#8E1742] bg-white'
                            : 'border-[#E5CED8] bg-[#F8ECF1]/60 hover:border-[#C89B48]'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#16225B]">
                            {method.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-[#6B4A5B]">
                            {method.carrier} · {method.eta}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#EEF9F1] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D7440]">
                          FREE
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Delivery Details */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    maxLength={120}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ananya Sharma"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya@example.com"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Phone Number
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Street Address &amp; House / Flat No.
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    maxLength={240}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="42 Blossom Residency, Indiranagar"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    required
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Bengaluru"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-postal"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    PIN / Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    required
                    maxLength={20}
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="560038"
                    className="mt-1 min-h-[38px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                  />
                </div>
              </div>

              {/* Payment Method Setup: UPI, Credit Card, Debit Card */}
              <div className="rounded-xl border border-[#EAD6DF] bg-white p-4">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#16225B]">
                  <Lock className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                  <span>Select Payment Method</span>
                </span>

                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'upi', label: 'UPI Pay', Icon: Smartphone },
                      { id: 'credit_card', label: 'Credit Card', Icon: CreditCard },
                      { id: 'debit_card', label: 'Debit Card', Icon: CreditCard },
                    ] as const
                  ).map((pm) => {
                    const Icon = pm.Icon;
                    const active = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => {
                          setErrorMsg('');
                          setPaymentMethod(pm.id);
                        }}
                        className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'border-[#8E1742] bg-[#FCEEF3] text-[#8E1742]'
                            : 'border-[#E5CED8] bg-[#FDF7F9] text-[#543746] hover:border-[#C87D9C]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{pm.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* UPI Setup Form */}
                {paymentMethod === 'upi' && (
                  <div className="mt-3.5 space-y-3 rounded-lg border border-[#F0D9E3] bg-[#FDF7F9] p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6B4A5B]">
                          MEVIQUE Merchant UPI ID
                        </p>
                        <p className="mt-0.5 font-mono text-xs font-semibold text-[#16225B]">
                          {merchantUpiId}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-[#E5CED8] bg-white px-2.5 text-[11px] font-medium text-[#16225B] hover:border-[#8E1742] cursor-pointer"
                      >
                        {copiedUpi ? (
                          <>
                            <Check className="h-3 w-3 text-[#1D7440]" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy ID</span>
                          </>
                        )}
                      </button>
                    </div>

                    <a
                      href={upiPayHref}
                      className="inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#16225B] bg-white px-3 py-1.5 text-xs font-semibold text-[#16225B] hover:bg-[#16225B] hover:text-white transition-colors"
                    >
                      <span>
                        Open GPay / PhonePe / Paytm (₹{grandTotalInr.toFixed(2)})
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <div>
                      <label
                        htmlFor="checkout-upi-ref"
                        className="block text-[11px] font-semibold text-[#16225B]"
                      >
                        Your UPI ID or 12-Digit UTR Reference
                      </label>
                      <input
                        id="checkout-upi-ref"
                        type="text"
                        required
                        maxLength={60}
                        value={upiRef}
                        onChange={(e) => setUpiRef(e.target.value)}
                        placeholder="yourname@okicici or 4128XXXXXXXX"
                        className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-xs text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Credit Card / Debit Card Form */}
                {(paymentMethod === 'credit_card' ||
                  paymentMethod === 'debit_card') && (
                  <div className="mt-3.5 space-y-2.5 rounded-lg border border-[#F0D9E3] bg-[#FDF7F9] p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#16225B]">
                        {paymentMethod === 'credit_card'
                          ? 'Credit Card Details'
                          : 'Debit Card Details'}
                      </span>
                      <span className="text-[10px] font-medium text-[#6B4A5B]">
                        Visa · Mastercard · RuPay
                      </span>
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-card-holder"
                        className="block text-[11px] font-semibold text-[#16225B]"
                      >
                        Cardholder Name
                      </label>
                      <input
                        id="checkout-card-holder"
                        type="text"
                        required
                        maxLength={80}
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="ANANYA SHARMA"
                        className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 text-xs uppercase text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-card-number"
                        className="block text-[11px] font-semibold text-[#16225B]"
                      >
                        Card Number
                      </label>
                      <input
                        id="checkout-card-number"
                        type="text"
                        inputMode="numeric"
                        required
                        value={cardNumber}
                        onChange={(e) =>
                          setCardNumber(formatCardNumberInput(e.target.value))
                        }
                        placeholder="4532 •••• •••• 1234"
                        className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 font-mono text-xs text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="checkout-card-exp"
                          className="block text-[11px] font-semibold text-[#16225B]"
                        >
                          Expiry (MM/YY)
                        </label>
                        <input
                          id="checkout-card-exp"
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) =>
                            setCardExpiry(formatExpiryInput(e.target.value))
                          }
                          placeholder="08/29"
                          className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 font-mono text-xs text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-card-cvv"
                          className="block text-[11px] font-semibold text-[#16225B]"
                        >
                          CVV
                        </label>
                        <input
                          id="checkout-card-cvv"
                          type="password"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) =>
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))
                          }
                          placeholder="•••"
                          className="mt-1 min-h-[36px] w-full rounded-lg border border-[#E5CED8] bg-white px-3 font-mono text-xs text-[#1A1A3A] focus:border-[#8E1742] focus:outline-none"
                        />
                      </div>
                    </div>

                    <p className="text-[10px] leading-snug text-[#6B4A5B]">
                      Privacy protected: only the masked last 4 digits are saved on your GST order invoice.
                    </p>
                  </div>
                )}

                <p className="mt-2.5 text-[11px] leading-relaxed text-[#6B4A5B]">
                  24-Hour Free Cancellation: Any customer can cancel an order within 24 hours of placing it in Track / Cancel Order. Paid UPI &amp; Card amounts switch to Refunded automatically.
                </p>
              </div>
            </div>

            <div className="border-t border-[#EAD6DF] bg-white px-6 py-4">
              <div className="space-y-1 text-xs text-[#543746]">
                <div className="flex justify-between">
                  <span>Taxable Subtotal</span>
                  <span className="tabular-nums">{fmt(discountedSubtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>CGST (2.5%) + SGST (2.5%)</span>
                  <span className="tabular-nums">{fmt(taxAmount)}</span>
                </div>
                <div className="flex justify-between text-[#1D7440]">
                  <span>{selectedMethod?.name ?? 'Shipping'}</span>
                  <span className="font-semibold">FREE</span>
                </div>
                <div className="flex justify-between border-t border-[#F4E6EC] pt-2 text-sm font-semibold text-[#16225B]">
                  <span>Total Payable ({currency})</span>
                  <span className="tabular-nums">{fmt(grandTotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || !user}
                className="mt-3 min-h-[44px] w-full rounded-lg bg-[#8E1742] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#701033] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {submitting
                  ? 'Saving Order & GST Invoice...'
                  : `Place Order · ${fmt(grandTotal)}`}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation Receipt */}
        {step === 'confirmed' && latestOrder && (
          <div className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-8">
            <div>
              <div className="flex items-center gap-2.5 text-[#2C6B49]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Order Saved to MEVIQUE Store
                </span>
              </div>

              <h3 className="mt-3 font-display text-2xl font-medium text-[#16225B]">
                Order #{latestOrder.orderNumber} Confirmed
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#543746]">
                GST Invoice{' '}
                <strong className="text-[#16225B]">
                  {latestOrder.invoiceNumber}
                </strong>{' '}
                has been generated for {latestOrder.customerName}. Free Shipping via{' '}
                {latestOrder.shippingMethodName} ({latestOrder.shippingEta}).
                Payment:{' '}
                <strong className="text-[#16225B]">
                  {PAYMENT_METHOD_LABELS[latestOrder.paymentMethod]}
                </strong>
                {latestOrder.paymentReference
                  ? ` (${latestOrder.paymentReference})`
                  : ''}
                . Need to cancel? Available for 24 hours inside Track / Cancel Order.
              </p>

              <div className="mt-6 rounded-xl border border-[#EAD6DF] bg-white p-4 text-xs">
                <div className="flex justify-between border-b border-[#F4E6EC] pb-2 text-[#6B4A5B]">
                  <span>Items ({latestOrder.items.length})</span>
                  <span>{latestOrder.createdAtLabel}</span>
                </div>
                <ul className="mt-3 space-y-2 text-sm">
                  {latestOrder.items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantId}`}
                      className="flex justify-between text-[#16225B]"
                    >
                      <span>
                        {item.quantity} × {item.name}
                      </span>
                      <span className="tabular-nums">
                        {formatCurrencyAmount(
                          item.price * item.quantity,
                          latestOrder.currency ?? 'INR',
                          true
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 space-y-1 border-t border-[#EAD6DF] pt-2.5 text-xs text-[#543746]">
                  <div className="flex justify-between">
                    <span>GST (5% · CGST + SGST)</span>
                    <span className="tabular-nums">
                      {formatCurrencyAmount(
                        latestOrder.taxAmount,
                        latestOrder.currency ?? 'INR',
                        true
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#1D7440]">
                    <span>Shipping</span>
                    <span className="font-semibold">FREE</span>
                  </div>
                  <div className="flex justify-between pt-1 text-sm font-semibold text-[#16225B]">
                    <span>Total Payable</span>
                    <span className="tabular-nums">
                      {formatCurrencyAmount(
                        latestOrder.total,
                        latestOrder.currency ?? 'INR',
                        true
                      )}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-2.5">
              <button
                type="button"
                onClick={() => onOpenInvoice(latestOrder)}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#8E1742] px-5 py-3 text-sm font-medium text-white hover:bg-[#701033] cursor-pointer"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>View &amp; Print Official GST Invoice</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  handleResetToBag();
                  onViewAllOrders();
                }}
                className="min-h-[42px] w-full rounded-lg border border-[#E5CED8] bg-white px-5 py-2.5 text-sm font-medium text-[#16225B] hover:border-[#8E1742] cursor-pointer"
              >
                Track or Cancel Order (24h Window)
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
