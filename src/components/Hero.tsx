import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Baby, Flower2, Gift, Moon, Package, Sparkles } from 'lucide-react';
import {
  BRAND_LOGO_BADGE,
  MEVO_DIAPER_IMAGE,
  MOONLIGHT_BOX_IMAGE,
  XL_PADS_IMAGE,
} from '../data/products';
import { ProductCategory } from '../types/store';

interface HeroProps {
  onSelectCategory: (cat: 'all' | ProductCategory) => void;
}

const CATEGORY_TILES: {
  id: ProductCategory;
  title: string;
  subtitle: string;
  bgClass: string;
  borderClass: string;
  iconColor: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'day-pads',
    title: 'Premium Pads',
    subtitle: '(XL 280mm)',
    bgClass: 'bg-[#FCEEF3]',
    borderClass: 'border-[#F2D4E0]',
    iconColor: 'text-[#B03263]',
    Icon: Flower2,
  },
  {
    id: 'moonlight',
    title: 'Moonlight Care',
    subtitle: '(XXL 320mm)',
    bgClass: 'bg-[#EEF1FA]',
    borderClass: 'border-[#D5DCF2]',
    iconColor: 'text-[#283B82]',
    Icon: Moon,
  },
  {
    id: 'baby-care',
    title: 'Mevo+ Diapers',
    subtitle: '(6–11 kg Soft)',
    bgClass: 'bg-[#F5EEF9]',
    borderClass: 'border-[#E4D4EE]',
    iconColor: 'text-[#7B529E]',
    Icon: Baby,
  },
  {
    id: 'travel',
    title: 'Sakura Pouches',
    subtitle: '(Travel Packs)',
    bgClass: 'bg-[#FFF5E6]',
    borderClass: 'border-[#F3DFC1]',
    iconColor: 'text-[#A67028]',
    Icon: Sparkles,
  },
  {
    id: 'bundles',
    title: 'Value Combos',
    subtitle: '(Day + Night)',
    bgClass: 'bg-[#FDF0F2]',
    borderClass: 'border-[#F2D7DC]',
    iconColor: 'text-[#8E1742]',
    Icon: Package,
  },
  {
    id: 'bundles',
    title: 'Cozy Gift Sets',
    subtitle: '(Mom & Baby)',
    bgClass: 'bg-[#F9EFF6]',
    borderClass: 'border-[#EBD6E6]',
    iconColor: 'text-[#963E71]',
    Icon: Gift,
  },
];

export const Hero: React.FC<HeroProps> = ({ onSelectCategory }) => {
  const [imgErr, setImgErr] = useState<Record<string, boolean>>({});

  const jumpTo = (cat: 'all' | ProductCategory) => {
    onSelectCategory(cat);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="border-b border-[#EAD6DF]">
      {/* Pastel Sky & Cloud Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#FBE7EF] via-[#FDF4F8] to-[#EFE9FA]">
        {/* Animated Cute Clouds & Twinkling Stars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden select-none"
        >
          {/* Floating left cloud */}
          <svg
            className="animate-cloud-drift absolute top-8 left-[6%] w-28 text-white/85"
            viewBox="0 0 120 60"
            fill="currentColor"
          >
            <path d="M25 50h70c11 0 20-8 20-18 0-9-7-17-16-18-3-11-13-18-25-18-10 0-19 5-24 13-3-1-6-2-10-2-11 0-20 9-20 20 0 1 0 3 .4 4C8 33 4 38 4 44c0 3 3 6 7 6h14z" />
          </svg>

          {/* Floating right cloud */}
          <svg
            className="animate-cloud-drift absolute top-6 right-[8%] w-24 text-white/80"
            style={{ animationDelay: '-3.5s' }}
            viewBox="0 0 120 60"
            fill="currentColor"
          >
            <path d="M25 50h70c11 0 20-8 20-18 0-9-7-17-16-18-3-11-13-18-25-18-10 0-19 5-24 13-3-1-6-2-10-2-11 0-20 9-20 20 0 1 0 3 .4 4C8 33 4 38 4 44c0 3 3 6 7 6h14z" />
          </svg>

          {/* Bottom soft rolling cloud puffs */}
          <svg
            className="absolute -bottom-3 left-0 h-16 w-full text-[#FDF7F9]/90"
            preserveAspectRatio="none"
            viewBox="0 0 1440 80"
            fill="currentColor"
          >
            <path d="M0,48 C120,10 240,10 360,44 C480,76 600,14 720,42 C840,70 960,12 1080,44 C1200,72 1320,20 1440,48 L1440,80 L0,80 Z" />
          </svg>

          {/* Twinkling cute 4-point stars */}
          <svg
            className="animate-star-twinkle absolute top-14 left-[39%] h-5 w-5 text-[#E5B869]"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" />
          </svg>
          <svg
            className="animate-star-twinkle absolute bottom-16 left-[18%] h-4 w-4 text-[#DF86A8]"
            style={{ animationDelay: '-1.5s' }}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" />
          </svg>
          <svg
            className="animate-star-twinkle absolute top-16 right-[29%] h-4 w-4 text-[#E5B869]"
            style={{ animationDelay: '-2.4s' }}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10L12 2Z" />
          </svg>
        </div>

        <div className="relative z-10 mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-12 md:py-16 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <div className="mb-4 inline-flex items-center gap-3">
              {!imgErr.logo && (
                <img
                  src={BRAND_LOGO_BADGE}
                  alt="MEVIQUE Official Brand Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr((p) => ({ ...p, logo: true }))}
                  className="h-12 w-12 shrink-0 rounded-full object-cover scale-[1.04] shadow-sm"
                />
              )}
              <div>
                <p className="font-display text-lg font-semibold tracking-wide text-[#16225B]">
                  MEVIQUE INDIA
                </p>
                <p className="text-[11px] font-medium tracking-wider uppercase text-[#8E1742]">
                  Inspired by Quality
                </p>
              </div>
            </div>

            <h1 className="font-display text-[clamp(2.35rem,4.2vw,3.6rem)] font-bold leading-[1.08] tracking-tight text-[#1A1635] text-balance">
              Softest Care,
              <br />
              Day &amp; Night
            </h1>

            <p className="mt-4 max-w-md text-base leading-relaxed text-[#4E3543]">
              Dermatologically tested personal hygiene &amp; baby care crafted
              with love.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => jumpTo('day-pads')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#B93268] to-[#8E1742] px-6 py-2.5 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 transition-shadow hover:shadow-md cursor-pointer"
              >
                <Flower2 className="h-4 w-4" aria-hidden="true" />
                <span>Shop Sanitary Pads</span>
              </motion.button>

              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => jumpTo('baby-care')}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-[#9E80BE] to-[#7D5FA0] px-6 py-2.5 text-sm font-medium text-white shadow-sm whitespace-nowrap shrink-0 transition-shadow hover:shadow-md cursor-pointer"
              >
                <Baby className="h-4 w-4" aria-hidden="true" />
                <span>Shop Baby Diapers</span>
              </motion.button>
            </div>
          </motion.div>

          {/* Right Cozy Floating 3-Pack Product Showcase */}
          <div className="relative flex min-h-[290px] items-center justify-center lg:col-span-7">
            <div className="relative flex w-full max-w-xl items-end justify-center gap-3 sm:gap-4">
              {/* Left floating XL Pads Box */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                onClick={() => jumpTo('day-pads')}
                className="animate-cozy-float w-[36%] cursor-pointer overflow-hidden rounded-2xl border border-[#F2D4E0] bg-white p-1.5 shadow-lg"
              >
                {!imgErr.xl ? (
                  <img
                    src={XL_PADS_IMAGE}
                    alt="MEVIQUE Premium Sanitary Pads XL"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErr((p) => ({ ...p, xl: true }))}
                    className="aspect-[4/3] w-full rounded-xl object-contain bg-white"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full rounded-xl bg-[#FCEEF3]" />
                )}
              </motion.div>

              {/* Center foreground Moonlight Care Box */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12 }}
                onClick={() => jumpTo('moonlight')}
                className="animate-cozy-float-delayed z-10 -mx-4 mb-2 w-[39%] cursor-pointer overflow-hidden rounded-2xl border-2 border-[#D8B15E]/70 bg-[#0F1D4A] p-1 shadow-xl"
              >
                {!imgErr.moon ? (
                  <img
                    src={MOONLIGHT_BOX_IMAGE}
                    alt="MEVIQUE Moonlight Care XXL"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErr((p) => ({ ...p, moon: true }))}
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full rounded-xl bg-[#0F1D4A]" />
                )}
              </motion.div>

              {/* Right floating Mevo+ Diaper Pack */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                onClick={() => jumpTo('baby-care')}
                className="animate-cozy-float-slow w-[36%] cursor-pointer overflow-hidden rounded-2xl border border-[#E4D4EE] bg-white p-1.5 shadow-lg"
              >
                {!imgErr.mevo ? (
                  <img
                    src={MEVO_DIAPER_IMAGE}
                    alt="MEVIQUE Mevo+ Soft Baby Diaper"
                    referrerPolicy="no-referrer"
                    onError={() => setImgErr((p) => ({ ...p, mevo: true }))}
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="aspect-[4/3] w-full rounded-xl bg-[#F5EEF9]" />
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Quick-Jump Cards Strip */}
      <div className="bg-[#FDF7F9] py-6">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-6 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORY_TILES.map((tile) => {
            const Icon = tile.Icon;
            return (
              <motion.button
                key={tile.title}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={() => jumpTo(tile.id)}
                className={`flex items-center gap-3 rounded-xl border ${tile.borderClass} ${tile.bgClass} px-3.5 py-3 text-left shadow-xs transition-shadow hover:shadow-sm cursor-pointer`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/85 ${tile.iconColor}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#16225B]">
                    {tile.title}
                  </p>
                  <p className="truncate text-[11px] text-[#6B4A5B]">
                    {tile.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
