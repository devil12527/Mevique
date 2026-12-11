import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  Cloud,
  Flower2,
  Heart,
  Leaf,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { formatStorePrice } from '../lib/currency';
import { CurrencyCode, Product } from '../types/store';
import {
  HERO_CAMPAIGN_IMAGE,
  MEVO_NURSERY_IMAGE,
  MOONLIGHT_PACK_IMAGE,
  SAKURA_POUCH_IMAGE,
  TESTIMONIALS,
} from '../data/products';

interface CycleComfortSectionProps {
  products: Product[];
  currency: CurrencyCode;
  onAddBundle: (items: Product[]) => void;
}

type FlowLevel = 'light' | 'balanced' | 'heavy';

const WHY_LOVED_ITEMS = [
  {
    title: 'Ultra Soft Top Sheet',
    subtitle: 'Gentle & rash-free care',
    bgClass: 'bg-[#FCEEF3]',
    borderClass: 'border-[#F2D4E0]',
    iconColor: 'text-[#B03263]',
    Icon: Cloud,
  },
  {
    title: '100% Leak Lock',
    subtitle: 'Up to 12 hours dryness',
    bgClass: 'bg-[#FFF6E8]',
    borderClass: 'border-[#F3E1C2]',
    iconColor: 'text-[#A67028]',
    Icon: ShieldCheck,
  },
  {
    title: 'Breathable & Safe',
    subtitle: 'Zero harmful chemicals',
    bgClass: 'bg-[#EFF8F2]',
    borderClass: 'border-[#CFEAD9]',
    iconColor: 'text-[#2D754D]',
    Icon: Leaf,
  },
  {
    title: 'Dermatologically Tested',
    subtitle: 'Certified gentle for you & baby',
    bgClass: 'bg-[#F5EEF9]',
    borderClass: 'border-[#E4D4EE]',
    iconColor: 'text-[#7B529E]',
    Icon: Sparkles,
  },
];

const COMMUNITY_PHOTOS = [
  {
    id: 'campaign',
    src: HERO_CAMPAIGN_IMAGE,
    alt: 'Women smiling with MEVIQUE hygiene boxes',
    caption: 'Daily Confidence',
  },
  {
    id: 'nursery',
    src: MEVO_NURSERY_IMAGE,
    alt: 'Gentle Mevo+ nursery care moment',
    caption: 'Mevo+ Nursery',
  },
  {
    id: 'sakura',
    src: SAKURA_POUCH_IMAGE,
    alt: 'MEVIQUE Sakura individual pouch wrapper',
    caption: 'Sakura Travel',
  },
  {
    id: 'moonlight',
    src: MOONLIGHT_PACK_IMAGE,
    alt: 'MEVIQUE Moonlight Care sleep pouch',
    caption: 'Moonlight 12H',
  },
];

function CommunityTile({
  photo,
}: {
  photo: { id: string; src: string; alt: string; caption: string };
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#EAD6DF] bg-[#FCEEF3]">
      {failed ? (
        <div className="flex h-full w-full items-center justify-center p-3 text-center text-xs font-medium text-[#8E1742]">
          {photo.caption}
        </div>
      ) : (
        <img
          src={photo.src}
          alt={photo.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      )}
    </div>
  );
}

export const CycleComfortSection: React.FC<CycleComfortSectionProps> = ({
  products,
  currency,
  onAddBundle,
}) => {
  const [flowLevel, setFlowLevel] = useState<FlowLevel>('balanced');
  const [includeNursery, setIncludeNursery] = useState<boolean>(false);
  const [bundleAdded, setBundleAdded] = useState(false);

  const recommendedItems = useMemo(() => {
    const byId = (id: string) => products.find((p) => p.id === id);
    const list: Product[] = [];

    if (flowLevel === 'light') {
      const pouch = byId('mevique-sakura-pouch');
      const xlBox = byId('mevique-xl-40-pads');
      if (pouch) list.push(pouch);
      if (xlBox) list.push(xlBox);
    } else if (flowLevel === 'balanced') {
      const xlBox = byId('mevique-xl-40-pads');
      const night6 = byId('mevique-moonlight-6-pack');
      const pouch = byId('mevique-sakura-pouch');
      if (xlBox) list.push(xlBox);
      if (night6) list.push(night6);
      if (pouch) list.push(pouch);
    } else {
      const xlBox = byId('mevique-xl-40-pads');
      const moonlight40 = byId('mevique-moonlight-xxl-40');
      if (xlBox) list.push(xlBox);
      if (moonlight40) list.push(moonlight40);
    }

    if (includeNursery) {
      const baby = byId('mevique-mevo-soft-diaper');
      if (baby) list.push(baby);
    }

    return list;
  }, [flowLevel, includeNursery, products]);

  const totalBundlePrice = recommendedItems.reduce((sum, p) => sum + p.price, 0);

  const handleAddCuratedSet = () => {
    onAddBundle(recommendedItems);
    setBundleAdded(true);
    window.setTimeout(() => setBundleAdded(false), 1600);
  };

  return (
    <>
      {/* Mockup Bottom Band: Why MEVIQUE is Loved + MEVIQUE Care Community */}
      <section className="border-b border-[#EAD6DF] bg-gradient-to-r from-[#FDF3F7] via-[#FDF8FA] to-[#F5EFFA] py-14 md:py-16">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Why MEVIQUE is Loved (2x2 Pastel Cards) */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2">
              <Heart className="h-5 w-5 fill-[#D95B89] text-[#D95B89]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#16225B]">
                Why MEVIQUE is Loved
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {WHY_LOVED_ITEMS.map((item) => {
                const Icon = item.Icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`flex items-start gap-3.5 rounded-xl border ${item.borderClass} ${item.bgClass} p-4 shadow-xs`}
                  >
                    <span
                      className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/90 ${item.iconColor}`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-[#16225B]">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#543746]">
                        {item.subtitle}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right: MEVIQUE Care Community Mosaic */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2">
              <Flower2 className="h-5 w-5 text-[#D95B89]" aria-hidden="true" />
              <h2 className="font-display text-2xl font-semibold text-[#16225B]">
                MEVIQUE Care Community
              </h2>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              {COMMUNITY_PHOTOS.map((photo) => (
                <CommunityTile key={photo.id} photo={photo} />
              ))}
            </div>

            <p className="mt-3.5 text-xs leading-relaxed text-[#6B4A5B]">
              Real cozy moments shared by families using MEVIQUE XL Day Pads, Moonlight Care XXL, and Mevo+ Soft Baby Diapers.
            </p>
          </div>
        </div>
      </section>

      {/* Cozy Cycle Box Builder + Moonlight Care & Quality Standard */}
      <section id="cycle-box" className="border-b border-[#EAD6DF] bg-[#F8ECF1]/70 py-16 md:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 lg:grid-cols-12 lg:items-start">
          {/* Interactive Flow Builder */}
          <div className="rounded-2xl border border-[#EAD6DF] bg-white p-6 md:p-8 lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
              Personalize Your Care Pack
            </p>
            <h2 className="mt-2 font-display text-2xl font-medium text-[#16225B] md:text-3xl text-balance">
              Build your cozy cycle box
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#543746]">
              Pair MEVIQUE XL 280mm day pads, Sakura travel pouches, and Moonlight Care XXL 320mm night protection to match your cycle rhythm.
            </p>

            <div className="mt-6">
              <span className="block text-xs font-semibold text-[#16225B]">
                1. Typical flow rhythm
              </span>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'light', label: 'Light & Daily' },
                    { id: 'balanced', label: 'Day + Night' },
                    { id: 'heavy', label: 'Heavy & 12h' },
                  ] as const
                ).map((opt) => {
                  const active = flowLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFlowLevel(opt.id)}
                      className={`min-h-[40px] rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'border-[#8E1742] bg-[#8E1742] text-white'
                          : 'border-[#E5CED8] bg-[#FDF7F9] text-[#543746] hover:border-[#C89B48] hover:text-[#16225B]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <span className="block text-xs font-semibold text-[#16225B]">
                2. Include Mevo+ Soft Baby Care?
              </span>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIncludeNursery(false)}
                  className={`min-h-[40px] rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    !includeNursery
                      ? 'border-[#16225B] bg-[#16225B] text-white'
                      : 'border-[#E5CED8] bg-[#FDF7F9] text-[#543746] hover:border-[#C89B48]'
                  }`}
                >
                  Sanitary Pads Only
                </button>
                <button
                  type="button"
                  onClick={() => setIncludeNursery(true)}
                  className={`min-h-[40px] rounded-full border px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    includeNursery
                      ? 'border-[#16225B] bg-[#16225B] text-white'
                      : 'border-[#E5CED8] bg-[#FDF7F9] text-[#543746] hover:border-[#C89B48]'
                  }`}
                >
                  Add Mevo+ Diapers (Size M)
                </button>
              </div>
            </div>

            {/* Recommended List */}
            <div className="mt-6 border-t border-[#EAD6DF] pt-5">
              <div className="flex items-center justify-between text-xs text-[#6B4A5B]">
                <span>Your MEVIQUE selection ({recommendedItems.length} packs)</span>
                <span className="font-semibold tabular-nums text-[#16225B]">
                  {formatStorePrice(totalBundlePrice, currency, false)}
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[#F4E6EC]">
                {recommendedItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <span className="font-medium text-[#16225B]">{item.name}</span>
                      <span className="ml-2 text-xs text-[#6B4A5B]">· {item.countLabel}</span>
                    </div>
                    <span className="text-xs font-semibold tabular-nums text-[#543746]">
                      {formatStorePrice(item.price, currency, false)}
                    </span>
                  </li>
                ))}
              </ul>

              <motion.button
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleAddCuratedSet}
                className={`mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-medium text-white transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] ${
                  bundleAdded ? 'bg-[#2C6B49]' : 'bg-[#8E1742] hover:bg-[#701033]'
                }`}
              >
                {bundleAdded ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Curated Set Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Add Curated Set to Bag · {formatStorePrice(totalBundlePrice, currency, false)}
                    </span>
                  </>
                )}
              </motion.button>
            </div>
          </div>

          {/* Moonlight & Quality Pillar */}
          <div id="our-care" className="lg:col-span-6 lg:pt-1">
            <div className="rounded-2xl border border-[#1E2F6B] bg-[#0F1D4A] p-6 text-white md:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#E6C578]">
                Inspired by Quality · Day &amp; Night Promise
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium text-white text-balance">
                A healthier, happier you from morning to moonlight
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#E3E7F7]">
                Every MEVIQUE pack combines airy cotton-soft comfort with dependable leak lock so you move freely by day and rest peacefully through heavy nights.
              </p>

              <div className="mt-7 divide-y divide-white/15 border-t border-b border-white/15">
                <div className="py-4">
                  <h3 className="font-display text-lg font-medium text-[#F6DF9F]">
                    01. Cottony Soft &amp; Rash-Free
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#D8DFF4]">
                    Dermatologically tested top sheets infused with natural extracts keep delicate skin calm and irritation-free.
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="font-display text-lg font-medium text-[#F6DF9F]">
                    02. Up to 12-Hour Moonlight Dryness
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#D8DFF4]">
                    Extra-long 280mm XL day pads and 320mm XXL Moonlight Care pads lock heavy flow cleanly with dual leak guards.
                  </p>
                </div>
                <div className="py-4">
                  <h3 className="font-display text-lg font-medium text-[#F6DF9F]">
                    03. No Harmful Chemicals
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#D8DFF4]">
                    Gentle for women and babies alike—our Mevo+ Soft diapers and MEVIQUE sanitary pads skip harsh bleaches and irritants.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Stories */}
      <section id="stories" className="border-b border-[#EAD6DF] py-16 md:py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
              Community Notes
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium text-[#16225B] text-balance">
              Confidence you can see, shared by our community
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-[#EAD6DF] bg-white p-6"
              >
                <p className="text-sm leading-relaxed text-[#4E3543]">
                  “{t.quote}”
                </p>
                <footer className="mt-6 border-t border-[#F4E6EC] pt-4">
                  <p className="text-sm font-semibold text-[#16225B]">{t.name}</p>
                  <p className="mt-0.5 text-xs text-[#6B4A5B]">
                    {t.location} · {t.outcome}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};
