import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Plus, Search, Star, X } from 'lucide-react';
import { formatStorePrice } from '../lib/currency';
import { CurrencyCode, Product, ProductCategory } from '../types/store';

interface ProductGridProps {
  products: Product[];
  currency: CurrencyCode;
  activeCategory: 'all' | ProductCategory;
  onCategoryChange: (cat: 'all' | ProductCategory) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

const CATEGORIES: { id: 'all' | ProductCategory; label: string }[] = [
  { id: 'all', label: 'All Products' },
  { id: 'day-pads', label: 'Sanitary Pads' },
  { id: 'moonlight', label: 'Moonlight Night' },
  { id: 'baby-care', label: 'Mevo+ Baby Care' },
  { id: 'travel', label: 'Travel Pouches' },
  { id: 'bundles', label: 'Value Combos' },
];

const BURST_PETALS = [
  { id: 'p1', dx: -22, dy: -34, rotate: -25, symbol: '✿', color: '#E27DA3' },
  { id: 'p2', dx: 4, dy: -42, rotate: 12, symbol: '♡', color: '#C84B78' },
  { id: 'p3', dx: 24, dy: -30, rotate: 28, symbol: '✦', color: '#E5B869' },
];

function ProductThumb({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FCEEF3] to-[#F4D4E0] p-6 text-center">
        <span className="font-display text-lg text-[#16225B]">{product.name}</span>
        <span className="mt-1 text-xs text-[#8E1742]">{product.countLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={product.image}
      alt={product.name}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.04] ${
        product.imageFit === 'contain' ? 'bg-white object-contain p-2' : 'object-cover'
      }`}
    />
  );
}

export const ProductGrid: React.FC<ProductGridProps> = ({
  products,
  currency,
  activeCategory,
  onCategoryChange,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [addedId, setAddedId] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState<{ id: string; seq: number } | null>(null);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat = activeCategory === 'all' || item.category === activeCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.countLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, activeCategory, searchQuery]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.inStock === false) return;
    onQuickAdd(product);
    setAddedId(product.id);
    setBurstKey((prev) => ({ id: product.id, seq: (prev?.seq ?? 0) + 1 }));
    window.setTimeout(() => {
      setAddedId((curr) => (curr === product.id ? null : curr));
    }, 1300);
  };

  return (
    <section id="shop" className="border-b border-[#EAD6DF] bg-white py-14 md:py-16">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
              MEVIQUE Collection
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-[#16225B] md:text-3xl text-balance">
              Our Best Sellers — Loved by Families
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#7B5B6B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search XL pads, Moonlight, Mevo+..."
              aria-label="Search MEVIQUE products"
              className="min-h-[42px] w-full rounded-full border border-[#E5CED8] bg-[#FDF7F9] pr-9 pl-10 text-sm text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8E1742]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-[#7B5B6B] hover:text-[#16225B] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter products by category"
          className="mt-7 flex flex-wrap items-center gap-2 border-b border-[#F2E2E9] pb-5"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] ${
                  isActive
                    ? 'bg-[#16225B] text-white shadow-xs'
                    : 'bg-[#F8ECF1] text-[#543746] hover:bg-[#F2DCE5] hover:text-[#16225B]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* 4-column Best Sellers Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-[#EAD6DF] bg-[#FDF7F9] px-6 py-12 text-center">
            <p className="font-display text-xl text-[#16225B]">
              No matching MEVIQUE items found
            </p>
            <p className="mt-2 text-sm text-[#6B4A5B]">
              Try clearing your search or viewing all collections.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-full bg-[#8E1742] px-5 py-2 text-sm font-medium text-white hover:bg-[#701033] cursor-pointer"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredProducts.map((product) => {
              const isAdded = addedId === product.id;
              const isMoonlight = product.themeTone === 'moonlight';
              const isPastel = product.themeTone === 'pastel';

              const thumbBg = isMoonlight
                ? 'bg-[#EEF1FA]'
                : isPastel
                ? 'bg-[#F7EEF9]'
                : 'bg-[#FCEEF3]';

              const buttonToneClass =
                product.inStock === false
                  ? 'bg-[#F2E6EB] text-[#8E6D7D] cursor-not-allowed'
                  : isAdded
                  ? 'bg-[#2C6B49] text-white cursor-pointer'
                  : isMoonlight
                  ? 'bg-[#222E6A] text-white hover:bg-[#162052] cursor-pointer'
                  : isPastel
                  ? 'bg-[#9472B8] text-white hover:bg-[#7A599D] cursor-pointer'
                  : 'bg-[#A32455] text-white hover:bg-[#8E1742] cursor-pointer';

              return (
                <motion.article
                  key={product.id}
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => onSelectProduct(product)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#EAD6DF] bg-white p-3.5 shadow-xs transition-shadow duration-200 hover:shadow-md"
                >
                  {/* 4:3 product image slot */}
                  <div className={`aspect-[4/3] w-full overflow-hidden rounded-xl ${thumbBg}`}>
                    <ProductThumb product={product} />
                  </div>

                  {/* Card body */}
                  <div className="mt-3.5 flex flex-1 flex-col">
                    <h3 className="font-display text-[17px] font-semibold leading-snug text-[#16225B] group-hover:text-[#8E1742] transition-colors line-clamp-2">
                      {product.name}
                    </h3>

                    {/* Unboxed clean metadata line (no pill wrapper) */}
                    <p className="mt-1.5 text-xs text-[#6B4A5B] line-clamp-1">
                      {product.countLabel}
                    </p>

                    {/* 5-star cozy rating row */}
                    <div
                      className="mt-2 flex items-center gap-1"
                      aria-label="Rated 4.9 out of 5 stars"
                    >
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <Star
                          key={idx}
                          className="h-3.5 w-3.5 fill-[#EAB34B] text-[#EAB34B]"
                          aria-hidden="true"
                        />
                      ))}
                      <span className="ml-1 text-[11px] font-medium tabular-nums text-[#7B5B6B]">
                        4.9
                      </span>
                    </div>

                    {/* Aligned bottom purchase row */}
                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#F4E6EC] pt-3.5 mt-4">
                      <span className="text-[16px] font-bold tabular-nums text-[#16225B]">
                        {formatStorePrice(product.price, currency, false)}
                      </span>

                      <div className="relative">
                        {/* Cute petal & heart burst on click */}
                        <AnimatePresence>
                          {burstKey && burstKey.id === product.id && (
                            <div
                              key={burstKey.seq}
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 flex items-center justify-center"
                            >
                              {BURST_PETALS.map((petal) => (
                                <motion.span
                                  key={petal.id}
                                  initial={{ opacity: 0.95, scale: 0.5, x: 0, y: 0, rotate: 0 }}
                                  animate={{
                                    opacity: 0,
                                    scale: 1.25,
                                    x: petal.dx,
                                    y: petal.dy,
                                    rotate: petal.rotate,
                                  }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                                  className="absolute text-sm font-bold select-none"
                                  style={{ color: petal.color }}
                                >
                                  {petal.symbol}
                                </motion.span>
                              ))}
                            </div>
                          )}
                        </AnimatePresence>

                        <motion.button
                          whileTap={{ scale: 0.94 }}
                          type="button"
                          disabled={product.inStock === false}
                          onClick={(e) => handleQuickAdd(e, product)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] ${buttonToneClass}`}
                        >
                          {product.inStock === false ? (
                            <span>Out of Stock</span>
                          ) : isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Add to Bag</span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
