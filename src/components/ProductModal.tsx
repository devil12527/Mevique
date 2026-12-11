import React, { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { formatStorePrice } from '../lib/currency';
import { CurrencyCode, Product, ProductVariant } from '../types/store';

interface ProductModalProps {
  product: Product | null;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  currency,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
      setImgFailed(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (activeVariant?.priceDelta ?? 0);
  const totalPrice = unitPrice * quantity;
  const isMoonlight = product.themeTone === 'moonlight';

  const handleAdd = () => {
    if (!activeVariant) return;
    onAddToCart(product, activeVariant, quantity);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#16225B]/45 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#EAD6DF] bg-[#FDF7F9] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAD6DF] bg-white text-[#16225B] transition-colors hover:bg-[#F8ECF1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left visual gallery */}
          <div
            className={`flex items-center justify-center p-6 lg:col-span-6 lg:p-8 ${
              isMoonlight ? 'bg-[#0F1D4A]' : 'bg-[#F8ECF1]'
            }`}
          >
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#EAD6DF]/60 bg-white">
              {!imgFailed ? (
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className={`h-full w-full ${
                    product.imageFit === 'contain' ? 'object-contain p-2 bg-white' : 'object-cover'
                  }`}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[#FCEEF3] p-6 text-center">
                  <span className="font-display text-xl text-[#16225B]">{product.name}</span>
                  <span className="mt-1 text-xs text-[#8E1742]">{product.countLabel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right contiguous purchase module */}
          <div className="flex flex-col p-6 lg:col-span-6 lg:p-8">
            <div className="flex items-center gap-2 text-xs text-[#6B4A5B]">
              <span className="uppercase tracking-wider font-semibold text-[#8E1742]">
                {product.categoryLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{product.absorbency}</span>
            </div>

            <h2
              id="pdp-modal-title"
              className="mt-2 font-display text-2xl font-medium text-[#16225B] sm:text-3xl"
            >
              {product.name}
            </h2>

            <p className="mt-2 text-xl font-semibold tabular-nums text-[#16225B]">
              {formatStorePrice(unitPrice, currency, false)}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#543746]">
              {product.description}
            </p>

            {/* Variant selector */}
            <div className="mt-6">
              <span className="block text-xs font-semibold text-[#16225B]">
                Select Pack Size
              </span>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === activeVariant?.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] ${
                        selected
                          ? 'border-[#8E1742] bg-white text-[#16225B]'
                          : 'border-[#E5CED8] bg-[#F8ECF1]/70 text-[#543746] hover:border-[#C89B48]'
                      }`}
                    >
                      <span className="text-xs font-semibold text-[#16225B] whitespace-nowrap">
                        {variant.label}
                      </span>
                      <span className="mt-0.5 text-[11px] text-[#6B4A5B]">
                        {variant.detail}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Materials breakdown */}
            <div className="mt-6 border-t border-[#EAD6DF] pt-5">
              <span className="block text-xs font-semibold text-[#16225B]">
                Quality &amp; Comfort Highlights
              </span>
              <ul className="mt-2.5 space-y-1.5 text-xs text-[#543746]">
                {product.materials.map((m) => (
                  <li key={m} className="flex items-start gap-2">
                    <span className="text-[#8E1742]" aria-hidden="true">
                      ·
                    </span>
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Quantity + Primary Add to Bag */}
            <div className="mt-8 flex items-center gap-3 pt-2">
              <div className="inline-flex min-h-[44px] items-center rounded-lg border border-[#E5CED8] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="inline-flex h-11 w-10 items-center justify-center text-[#543746] hover:text-[#16225B] cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums text-[#16225B]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="inline-flex h-11 w-10 items-center justify-center text-[#543746] hover:text-[#16225B] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={product.inStock === false}
                onClick={handleAdd}
                className="flex-1 min-h-[44px] rounded-lg bg-[#8E1742] px-5 py-3 text-sm font-medium text-white whitespace-nowrap transition-colors duration-150 hover:bg-[#701033] disabled:cursor-not-allowed disabled:bg-[#D6BCC7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] focus-visible:ring-offset-2 cursor-pointer"
              >
                {product.inStock === false
                  ? 'Currently Out of Stock'
                  : `Add to Bag · ${formatStorePrice(totalPrice, currency, false)}`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
