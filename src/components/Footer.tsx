import React, { useState } from 'react';
import {
  Instagram,
  Lock,
  MessageCircle,
  Share2,
  Youtube,
} from 'lucide-react';
import { BRAND_LOGO_BADGE } from '../data/products';
import { buildWhatsAppUrl } from '../services/storeService';
import { StoreContactConfig, CurrencyCode } from '../types/store';
import { CURRENCY_LIST } from '../lib/currency';
import { RAIN_THEMES, RainTheme } from './FlowerRain';

interface FooterProps {
  flowerRainEnabled: boolean;
  rainTheme: RainTheme;
  currency: CurrencyCode;
  contactConfig: StoreContactConfig;
  onSelectRainTheme: (theme: RainTheme) => void;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onOpenMyOrders: () => void;
  onOpenOwnerPortal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  flowerRainEnabled,
  rainTheme,
  currency,
  contactConfig,
  onSelectRainTheme,
  onCurrencyChange,
  onOpenMyOrders,
  onOpenOwnerPortal,
}) => {
  const [badgeError, setBadgeError] = useState(false);
  const socialHandle = contactConfig.socialHandle || 'meviqueindia';
  const whatsappHref = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    `Hi MEVIQUE India (@${socialHandle}), I have a question about MEVIQUE products.`
  );

  return (
    <footer className="bg-[#FDF7F9] py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3.5">
          {!badgeError && (
            <img
              src={BRAND_LOGO_BADGE}
              alt="MEVIQUE emblem"
              referrerPolicy="no-referrer"
              onError={() => setBadgeError(true)}
              className="h-12 w-12 shrink-0 rounded-full object-cover scale-[1.04] shadow-xs"
            />
          )}
          <div>
            <span className="font-display text-2xl font-semibold text-[#16225B]">
              MEVIQUE
            </span>
            <p className="mt-0.5 text-xs text-[#6B4A5B]">
              Inspired by Quality · @{socialHandle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#543746]">
          <a href="#shop" className="hover:text-[#8E1742] transition-colors">
            Shop All
          </a>
          <a href="#sensitive-skin" className="hover:text-[#8E1742] transition-colors">
            Sensitive Skin Blog
          </a>
          <a href="#customer-care" className="hover:text-[#8E1742] transition-colors">
            Customer Care
          </a>
          <button
            type="button"
            onClick={onOpenMyOrders}
            className="hover:text-[#8E1742] transition-colors cursor-pointer"
          >
            Track / Cancel Order
          </button>

          <select
            aria-label="Footer currency selector"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="rounded-full border border-[#EAD6DF] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#16225B] focus:border-[#8E1742] focus:outline-none cursor-pointer"
          >
            {CURRENCY_LIST.map((c) => (
              <option key={c.code} value={c.code}>
                {c.shortLabel}
              </option>
            ))}
          </select>

          {/* Compact cute rain style selector */}
          <div className="flex items-center gap-1 rounded-full border border-[#EAD6DF] bg-white p-1">
            {RAIN_THEMES.map((t) => {
              const active = rainTheme === t.id && flowerRainEnabled;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectRainTheme(t.id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FCEEF3] text-[#8E1742]'
                      : 'text-[#6B4A5B] hover:text-[#16225B]'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Social Media (@meviqueindia) & WhatsApp strip */}
      <div className="mx-auto mt-7 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-[#EAD6DF] px-6 pt-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#543746]">
          <span className="font-semibold text-[#16225B]">
            Connect with @{socialHandle}:
          </span>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#BFE8CD] bg-[#EEF9F1] px-3 py-1.5 font-medium text-[#1D7440] transition-colors hover:bg-[#DCF4E3]"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <a
            href={`https://www.instagram.com/${socialHandle}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD6DF] bg-white px-3 py-1.5 font-medium text-[#16225B] transition-colors hover:border-[#C84B78] hover:text-[#8E1742]"
          >
            <Instagram className="h-3.5 w-3.5 text-[#C84B78]" aria-hidden="true" />
            <span>Instagram</span>
          </a>
          <a
            href={`https://www.facebook.com/${socialHandle}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD6DF] bg-white px-3 py-1.5 font-medium text-[#16225B] transition-colors hover:border-[#3B5998]"
          >
            <Share2 className="h-3.5 w-3.5 text-[#3B5998]" aria-hidden="true" />
            <span>Facebook</span>
          </a>
          <a
            href={`https://www.youtube.com/@${socialHandle}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAD6DF] bg-white px-3 py-1.5 font-medium text-[#16225B] transition-colors hover:border-[#D93025]"
          >
            <Youtube className="h-3.5 w-3.5 text-[#D93025]" aria-hidden="true" />
            <span>YouTube</span>
          </a>
        </div>
      </div>

      <div className="mx-auto mt-6 flex max-w-6xl flex-col gap-3 border-t border-[#EAD6DF] px-6 pt-6 text-xs text-[#876576] sm:flex-row sm:items-center sm:justify-between">
        <span>
          © {new Date().getFullYear()} MEVIQUE Care · Crafted with gentle care for every cycle.
        </span>
        <button
          type="button"
          onClick={onOpenOwnerPortal}
          className="inline-flex items-center gap-1.5 self-start text-[11px] text-[#967787] hover:text-[#16225B] transition-colors cursor-pointer sm:self-auto"
        >
          <Lock className="h-3 w-3" aria-hidden="true" />
          <span>Store Manager</span>
        </button>
      </div>
    </footer>
  );
};
