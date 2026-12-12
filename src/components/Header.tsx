import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { User } from 'firebase/auth';
import {
  Bell,
  CheckCheck,
  Flower2,
  Heart,
  Instagram,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Package,
  Pause,
  Play,
  Share2,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  UserCircle2,
  X,
  Youtube,
} from 'lucide-react';
import { BRAND_LOGO_BADGE } from '../data/products';
import { signInWithGoogle, signOutUser } from '../lib/firebase';
import { buildWhatsAppUrl } from '../services/storeService';
import { CURRENCY_LIST } from '../lib/currency';
import {
  CurrencyCode,
  ProductCategory,
  StoreContactConfig,
  StoreNotification,
} from '../types/store';
import { RAIN_THEMES, RainTheme } from './FlowerRain';

interface HeaderProps {
  cartCount: number;
  currency: CurrencyCode;
  user: User | null;
  isAdmin: boolean;
  flowerRainEnabled: boolean;
  rainTheme: RainTheme;
  notifications: StoreNotification[];
  unreadCount: number;
  contactConfig: StoreContactConfig;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onToggleFlowerRain: () => void;
  onSelectRainTheme: (theme: RainTheme) => void;
  onMarkNotificationsRead: () => void;
  onNotificationClick: (notification: StoreNotification) => void;
  onOpenCart: () => void;
  onOpenMyOrders: () => void;
  onOpenOwnerPortal: () => void;
  onSelectCategory: (cat: 'all' | ProductCategory) => void;
}

function RainThemeIcon({ theme }: { theme: RainTheme }) {
  if (theme === 'hearts') {
    return <Heart className="h-3.5 w-3.5 text-[#C84B78]" aria-hidden="true" />;
  }
  if (theme === 'starlight') {
    return <Moon className="h-3.5 w-3.5 text-[#3B4E9A]" aria-hidden="true" />;
  }
  if (theme === 'butterflies') {
    return <Sparkles className="h-3.5 w-3.5 text-[#7B529E]" aria-hidden="true" />;
  }
  return <Flower2 className="h-3.5 w-3.5 text-[#B03263]" aria-hidden="true" />;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  currency,
  user,
  isAdmin,
  flowerRainEnabled,
  rainTheme,
  notifications,
  unreadCount,
  contactConfig,
  onCurrencyChange,
  onToggleFlowerRain,
  onSelectRainTheme,
  onMarkNotificationsRead,
  onNotificationClick,
  onOpenCart,
  onOpenMyOrders,
  onOpenOwnerPortal,
  onSelectCategory,
}) => {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.photoURL]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const jumpToCategory = (cat: 'all' | ProductCategory) => {
    setMenuOpen(false);
    onSelectCategory(cat);
    document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToSection = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const socialHandle = contactConfig.socialHandle || 'meviqueindia';
  const whatsappUrl = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    `Hi MEVIQUE India (@${socialHandle}), I would love help with an order or product question.`
  );

  const userInitial =
    (user?.displayName || user?.email || 'M').trim().charAt(0).toUpperCase();

  return (
    <div className="sticky top-0 z-30 print:hidden">
      {bannerVisible && (
        <div className="relative flex h-8 items-center justify-center border-b border-[#F2D4E0] bg-gradient-to-r from-[#FCE7EF] via-[#FFF4F8] to-[#F4EBFA] px-8 text-center text-[11px] font-medium tracking-wide text-[#6E2846]">
          <span className="truncate">
            FREE SHIPPING ON EVERY ORDER · GST TAX INVOICE · 10% OFF CODE: BLOOM10 · 24H ORDER CANCEL
          </span>
          <button
            type="button"
            onClick={() => setBannerVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 inline-flex h-6 w-6 items-center justify-center rounded text-[#7D4B61] hover:text-[#16225B] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#EAD6DF] bg-[#FFFFFF]/94 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Zone 1 (Top-Left): Menu Bar Toggle + Brand Logo & Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAD6DF] bg-[#FDF7F9] text-[#16225B] transition-colors hover:border-[#8E1742] hover:bg-[#FCEEF3] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742]"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <a
              href="#top"
              className="flex items-center gap-2.5 rounded-full pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742]"
            >
              {!logoFailed && (
                <img
                  src={BRAND_LOGO_BADGE}
                  alt="MEVIQUE Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoFailed(true)}
                  className="h-10 w-10 sm:h-11 sm:w-11 shrink-0 rounded-full object-cover scale-[1.04] shadow-xs"
                />
              )}
              <span className="font-display text-xl font-semibold tracking-wide text-[#16225B] whitespace-nowrap sm:text-2xl">
                MEVIQUE
              </span>
            </a>
          </div>

          {/* Zone 2: Single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#543746]"
          >
            <button
              type="button"
              onClick={() => jumpToCategory('all')}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#8E1742] hover:underline underline-offset-4 cursor-pointer"
            >
              Shop All
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('sensitive-skin')}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#8E1742] hover:underline underline-offset-4 cursor-pointer"
            >
              Sensitive Skin Blog
            </button>
            <button
              type="button"
              onClick={() => jumpToCategory('moonlight')}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#8E1742] hover:underline underline-offset-4 cursor-pointer"
            >
              Moonlight Care
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('customer-care')}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#8E1742] hover:underline underline-offset-4 cursor-pointer"
            >
              Customer Care
            </button>
            <button
              type="button"
              onClick={onOpenMyOrders}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#8E1742] hover:underline underline-offset-4 cursor-pointer"
            >
              Track / Cancel
            </button>
          </nav>

          {/* Zone 3: Currency Switcher, Notification Bell, Google Profile, Circular Rain Toggle, Bag */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              aria-label="Select store currency"
              title="Change currency"
              className="hidden sm:inline-flex h-9 rounded-full border border-[#EAD6DF] bg-[#FDF7F9] px-2.5 text-xs font-semibold text-[#16225B] transition-colors hover:border-[#8E1742] focus:border-[#8E1742] focus:outline-none cursor-pointer"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.shortLabel}
                </option>
              ))}
            </select>

            {/* Notification Bell + Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  setNotifOpen((prev) => !prev);
                }}
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAD6DF] bg-[#FDF7F9] text-[#16225B] transition-colors hover:border-[#8E1742] hover:bg-[#FCEEF3] cursor-pointer"
              >
                <Bell className="h-4 w-4" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#8E1742] px-1 text-[10px] font-bold tabular-nums text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-[#EAD6DF] bg-white shadow-xl z-40"
                  >
                    <div className="flex items-center justify-between border-b border-[#F2E2E9] bg-[#FDF7F9] px-4 py-3">
                      <span className="text-xs font-semibold text-[#16225B]">
                        MEVIQUE Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={onMarkNotificationsRead}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8E1742] hover:underline cursor-pointer"
                        >
                          <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Mark read</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 divide-y divide-[#F6EAF0] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <p className="p-5 text-center text-xs text-[#6B4A5B]">
                          All caught up! No new notifications.
                        </p>
                      ) : (
                        notifications.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              onNotificationClick(item);
                            }}
                            className="w-full px-4 py-3 text-left transition-colors hover:bg-[#FDF7F9] cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#16225B]">
                                {item.title}
                              </span>
                              <span className="shrink-0 text-[10px] text-[#876576]">
                                {item.timeLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#543746]">
                              {item.body}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Google Profile Button + Popover */}
            <div className="relative" ref={profileRef}>
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setProfileOpen((prev) => !prev);
                  }}
                  aria-label="Open Google Profile menu"
                  aria-expanded={profileOpen}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-[#EAD6DF] bg-[#FDF7F9] pr-2.5 pl-1 text-xs font-medium text-[#16225B] transition-colors hover:border-[#8E1742] cursor-pointer"
                >
                  {user.photoURL && !avatarFailed ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Google Profile'}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#8E1742] text-xs font-bold text-white">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden md:inline max-w-[90px] truncate">
                    {user.displayName?.split(' ')[0] || 'Profile'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => signInWithGoogle().catch(() => {})}
                  title="Sign in with Google Profile"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#EAD6DF] bg-[#FDF7F9] px-3 text-xs font-medium text-[#16225B] whitespace-nowrap transition-colors hover:border-[#8E1742] hover:bg-[#FCEEF3] cursor-pointer"
                >
                  <UserCircle2 className="h-4 w-4 text-[#8E1742]" aria-hidden="true" />
                  <span className="hidden sm:inline">Google Sign In</span>
                </button>
              )}

              <AnimatePresence>
                {profileOpen && user && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-[#EAD6DF] bg-white shadow-xl z-40"
                  >
                    <div className="border-b border-[#F2E2E9] bg-[#FDF7F9] px-4 py-3">
                      <p className="truncate text-xs font-semibold text-[#16225B]">
                        {user.displayName || 'MEVIQUE Customer'}
                      </p>
                      <p className="truncate text-[11px] text-[#6B4A5B]">
                        {user.email}
                      </p>
                    </div>

                    <div className="p-2 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          onOpenMyOrders();
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-medium text-[#16225B] hover:bg-[#FCEEF3] cursor-pointer"
                      >
                        <Package className="h-4 w-4 text-[#8E1742]" aria-hidden="true" />
                        <span>My Orders &amp; 24h Cancel</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          scrollToSection('customer-care');
                        }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-medium text-[#16225B] hover:bg-[#FCEEF3] cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
                        <span>Customer Care &amp; WhatsApp</span>
                      </button>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            onOpenOwnerPortal();
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left font-medium text-[#16225B] hover:bg-[#EEF1FA] cursor-pointer"
                        >
                          <Lock className="h-4 w-4 text-[#16225B]" aria-hidden="true" />
                          <span>Store Manager Dashboard</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          void signOutUser();
                        }}
                        className="mt-1 flex w-full items-center gap-2 border-t border-[#F4E6EC] px-3 pt-2.5 pb-2 text-left font-medium text-[#8E1742] hover:bg-[#FFF5F7] cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Circular Rain Stop / Play toggle button at the top */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={onToggleFlowerRain}
              aria-pressed={!flowerRainEnabled}
              title={flowerRainEnabled ? 'Stop cute rain' : 'Start cute rain'}
              aria-label={flowerRainEnabled ? 'Stop cute rain' : 'Start cute rain'}
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] ${
                flowerRainEnabled
                  ? 'border-[#F0C8D9] bg-[#FCEEF3] text-[#8E1742] hover:bg-[#F7DCE7]'
                  : 'border-[#E2D4DC] bg-[#F5F2F4] text-[#6B4A5B] hover:bg-[#EAE1E6]'
              }`}
            >
              {flowerRainEnabled ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 translate-x-0.5" aria-hidden="true" />
              )}
            </motion.button>

            <motion.button
              key={cartCount}
              initial={{ scale: 0.94 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              type="button"
              onClick={onOpenCart}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#8E1742] px-4 py-2 text-xs sm:text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#701033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742] focus-visible:ring-offset-2 focus-visible:ring-offset-white cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span className="tabular-nums">Bag ({cartCount})</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Slide-out Left Menu Bar Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex bg-[#16225B]/45 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              aria-label="MEVIQUE navigation menu"
              className="flex h-full w-full max-w-xs flex-col overflow-y-auto border-r border-[#EAD6DF] bg-[#FDF7F9] shadow-2xl"
            >
              {/* Drawer Brand Header */}
              <div className="flex items-center justify-between border-b border-[#EAD6DF] bg-white px-5 py-4">
                <div className="flex items-center gap-2.5">
                  {!logoFailed && (
                    <img
                      src={BRAND_LOGO_BADGE}
                      alt="MEVIQUE Logo"
                      referrerPolicy="no-referrer"
                      className="h-10 w-10 shrink-0 rounded-full object-cover scale-[1.04] shadow-xs"
                    />
                  )}
                  <div>
                    <span className="font-display text-xl font-semibold text-[#16225B]">
                      MEVIQUE
                    </span>
                    <p className="text-[10px] text-[#6B4A5B]">@{socialHandle}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAD6DF] bg-[#FDF7F9] text-[#543746] hover:text-[#16225B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-6 p-5">
                {/* Google Profile Card inside Menu */}
                <div className="rounded-2xl border border-[#EAD6DF] bg-white p-4">
                  {user ? (
                    <div className="flex items-center gap-3">
                      {user.photoURL && !avatarFailed ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Google Profile'}
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8E1742] text-sm font-bold text-white">
                          {userInitial}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#16225B]">
                          {user.displayName || 'MEVIQUE Member'}
                        </p>
                        <p className="truncate text-[11px] text-[#6B4A5B]">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        void signInWithGoogle().catch(() => {});
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#8E1742] px-4 py-2 text-xs font-medium text-white hover:bg-[#701033] cursor-pointer"
                    >
                      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sign in with Google Profile</span>
                    </button>
                  )}
                </div>

                {/* Shop Collections */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]">
                    Shop Categories
                  </p>
                  <div className="mt-2 space-y-1 text-sm font-medium text-[#16225B]">
                    {(
                      [
                        { id: 'all', label: 'All Products' },
                        { id: 'day-pads', label: 'Premium Sanitary Pads (XL)' },
                        { id: 'moonlight', label: 'Moonlight Care (XXL 320mm)' },
                        { id: 'baby-care', label: 'Mevo+ Soft Baby Diapers' },
                        { id: 'travel', label: 'Sakura Travel Pouches' },
                        { id: 'bundles', label: 'Cozy Value Combos' },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => jumpToCategory(cat.id)}
                        className="block w-full rounded-xl px-3 py-2 text-left text-xs transition-colors hover:bg-white hover:text-[#8E1742] cursor-pointer"
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Wellness & Customer Care */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]">
                    Wellness &amp; Customer Tools
                  </p>
                  <div className="mt-2 space-y-1 text-xs font-medium text-[#16225B]">
                    <button
                      type="button"
                      onClick={() => scrollToSection('cycle-box')}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white hover:text-[#8E1742] cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                      <span>Build Cozy Cycle Box</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('sensitive-skin')}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white hover:text-[#8E1742] cursor-pointer"
                    >
                      <Stethoscope className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                      <span>Sensitive Skin &amp; Gynecologist Blog</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onOpenMyOrders();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white hover:text-[#8E1742] cursor-pointer"
                    >
                      <Package className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                      <span>Track Orders &amp; 24h Cancel</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToSection('customer-care')}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left hover:bg-white hover:text-[#8E1742] cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" aria-hidden="true" />
                      <span>Customer Support &amp; Contact Us</span>
                    </button>
                  </div>
                </div>

                {/* Currency Selector inside Mobile Drawer */}
                <div>
                  <label
                    htmlFor="drawer-currency-select"
                    className="block text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]"
                  >
                    Display Currency
                  </label>
                  <select
                    id="drawer-currency-select"
                    value={currency}
                    onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
                    className="mt-2 min-h-[38px] w-full rounded-xl border border-[#EAD6DF] bg-white px-3 text-xs font-semibold text-[#16225B] focus:border-[#8E1742] focus:outline-none"
                  >
                    {CURRENCY_LIST.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Cute Rain Style Picker */}
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]">
                    Cute Cozy Rain
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {RAIN_THEMES.map((t) => {
                      const active = rainTheme === t.id && flowerRainEnabled;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onSelectRainTheme(t.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#8E1742] bg-[#FCEEF3] text-[#8E1742]'
                              : 'border-[#EAD6DF] bg-white text-[#543746]'
                          }`}
                        >
                          <RainThemeIcon theme={t.id} />
                          <span>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* WhatsApp & @meviqueindia Social Accounts */}
                <div className="border-t border-[#EAD6DF] pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]">
                    WhatsApp &amp; @{socialHandle}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 rounded-full bg-[#1E8E49] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#17723A]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat on WhatsApp</span>
                    </a>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-medium">
                      <a
                        href={`https://www.instagram.com/${socialHandle}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1 rounded-xl border border-[#EAD6DF] bg-white py-2 text-[#16225B] hover:border-[#8E1742]"
                      >
                        <Instagram className="h-3.5 w-3.5 text-[#C84B78]" aria-hidden="true" />
                        <span>IG</span>
                      </a>
                      <a
                        href={`https://www.facebook.com/${socialHandle}/`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1 rounded-xl border border-[#EAD6DF] bg-white py-2 text-[#16225B] hover:border-[#8E1742]"
                      >
                        <Share2 className="h-3.5 w-3.5 text-[#3B5998]" aria-hidden="true" />
                        <span>FB</span>
                      </a>
                      <a
                        href={`https://www.youtube.com/@${socialHandle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1 rounded-xl border border-[#EAD6DF] bg-white py-2 text-[#16225B] hover:border-[#8E1742]"
                      >
                        <Youtube className="h-3.5 w-3.5 text-[#D93025]" aria-hidden="true" />
                        <span>YT</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
