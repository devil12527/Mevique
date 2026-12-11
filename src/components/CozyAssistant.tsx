import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RotateCcw, Send, Sparkles, X } from 'lucide-react';
import {
  CartItem,
  CurrencyCode,
  Product,
  ShippingMethod,
  StoreContactConfig,
} from '../types/store';
import { formatStorePrice } from '../lib/currency';

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface CozyAssistantProps {
  isOpen: boolean;
  pendingPrompt: string | null;
  products?: Product[];
  shippingMethods?: ShippingMethod[];
  cart?: CartItem[];
  currency?: CurrencyCode;
  contactConfig?: StoreContactConfig;
  onOpenChange: (open: boolean) => void;
  onConsumePendingPrompt: () => void;
}

const WELCOME_MESSAGE: AssistantMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Hi sweetie! I am Meviyo, your cute MEVIQUE care girl. Ask me anything—sanitary pads, Moonlight Care 12H protection, sensitive skin tips, UPI/Card payment & GST tax invoices, Free Shipping, currency switching, or 24-hour order cancel—in English, Hindi, or Hinglish!',
};

const STARTER_PROMPTS = [
  'Which pad is best for heavy overnight flow?',
  'UPI, Credit/Debit Card payment & GST invoice kaise milta hai?',
  'How does 24-hour order cancel & refund work?',
  'Currency change aur BLOOM10 offer batao',
];

function CuteMeviyoMascot({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      {/* Soft pastel aura circle */}
      <circle cx="32" cy="32" r="30" fill="#FFF3F8" />

      {/* Back cute bob hair */}
      <path
        d="M15 33C14 20 21 11 32 11C43 11 50 20 49 33C50 40 47.5 45.5 43.5 47.5L20.5 47.5C16.5 45.5 14 40 15 33Z"
        fill="#6D3D56"
      />

      {/* Cozy pastel collar & shoulder */}
      <path
        d="M18 55.5C19.5 47.5 25 44.5 32 44.5C39 44.5 44.5 47.5 46 55.5"
        fill="#F49CB9"
      />
      {/* Sweet white Peter Pan collar */}
      <path
        d="M25.5 45.2L32 49.5L28 50.8C25.2 50.2 24 47.8 25.5 45.2Z"
        fill="#FFFFFF"
      />
      <path
        d="M38.5 45.2L32 49.5L36 50.8C38.8 50.2 40 47.8 38.5 45.2Z"
        fill="#FFFFFF"
      />
      {/* Tiny bow */}
      <circle cx="32" cy="49.5" r="2" fill="#8E1742" />

      {/* Cute warm face */}
      <ellipse cx="32" cy="31.5" rx="13.5" ry="13.2" fill="#FFE7DC" />

      {/* Side hair strands framing face */}
      <path
        d="M18.5 28C17.8 35 19.2 41 22.5 43.5C20.5 38.5 20.5 32 21.8 26.5L18.5 28Z"
        fill="#6D3D56"
      />
      <path
        d="M45.5 28C46.2 35 44.8 41 41.5 43.5C43.5 38.5 43.5 32 42.2 26.5L45.5 28Z"
        fill="#6D3D56"
      />

      {/* Soft cute bangs */}
      <path
        d="M18.2 27.5C19.5 17 25.5 12.5 32.5 12.5C39.5 12.5 44.8 17 45.8 27.5C42.5 23.2 39 21.5 36.2 25.5C34.2 22 31.8 21.2 29.5 25.8C27 22 23 23 18.2 27.5Z"
        fill="#7E4863"
      />
      {/* Gentle hair shine arc */}
      <path
        d="M25.5 16.5C28.5 14.8 34.5 14.8 37.8 16.5"
        stroke="#B37D97"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Rosy pastel cheeks */}
      <ellipse cx="22.8" cy="35.2" rx="3.1" ry="1.8" fill="#F89EC0" opacity="0.72" />
      <ellipse cx="41.2" cy="35.2" rx="3.1" ry="1.8" fill="#F89EC0" opacity="0.72" />

      {/* Bright sparkling eyes */}
      <circle cx="26.3" cy="31.8" r="2.5" fill="#16225B" />
      <circle cx="37.7" cy="31.8" r="2.5" fill="#16225B" />
      {/* Cute eyelashes */}
      <path
        d="M23.2 30.2L24.5 31M39.5 31L40.8 30.2"
        stroke="#16225B"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Eye catchlights */}
      <circle cx="27.2" cy="30.9" r="0.95" fill="#FFFFFF" />
      <circle cx="38.6" cy="30.9" r="0.95" fill="#FFFFFF" />
      <circle cx="25.5" cy="32.7" r="0.45" fill="#FFFFFF" />
      <circle cx="36.9" cy="32.7" r="0.45" fill="#FFFFFF" />

      {/* Tiny delicate eyebrows */}
      <path
        d="M24.2 27.8C25.3 27.1 27.1 27.1 28.2 27.8"
        stroke="#5D3248"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M35.8 27.8C36.9 27.1 38.7 27.1 39.8 27.8"
        stroke="#5D3248"
        strokeWidth="1.15"
        strokeLinecap="round"
      />

      {/* Sweet smiling mouth */}
      <path
        d="M29.4 36.8C30.6 38.5 33.4 38.5 34.6 36.8"
        stroke="#8E1742"
        strokeWidth="1.65"
        strokeLinecap="round"
      />

      {/* Cute Sakura Blossom Hairclip on right side */}
      <g transform="translate(43, 19)">
        <circle cx="0" cy="-3.2" r="2.2" fill="#F9B5CD" />
        <circle cx="3.1" cy="-1" r="2.2" fill="#F48FB1" />
        <circle cx="1.9" cy="2.6" r="2.2" fill="#F9B5CD" />
        <circle cx="-1.9" cy="2.6" r="2.2" fill="#F48FB1" />
        <circle cx="-3.1" cy="-1" r="2.2" fill="#F9B5CD" />
        <circle cx="0" cy="0" r="1.5" fill="#FFE082" />
      </g>
    </svg>
  );
}

export const CozyAssistant: React.FC<CozyAssistantProps> = ({
  isOpen,
  pendingPrompt,
  products = [],
  shippingMethods = [],
  cart = [],
  currency = 'INR',
  contactConfig,
  onOpenChange,
  onConsumePendingPrompt,
}) => {
  const [messages, setMessages] = useState<AssistantMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  const liveStoreContext = useMemo(() => {
    const activeShipping = shippingMethods.filter((s) => s.active !== false);
    const cartSubtotalInr = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    return {
      currency,
      products: products.map((p) => ({
        name: p.name,
        categoryLabel: p.categoryLabel,
        priceFormatted: formatStorePrice(p.price, currency, false),
        countLabel: p.countLabel,
        inStock: p.inStock !== false,
        featuredTag: p.featuredTag,
        variants: p.variants.map(
          (v) =>
            `${v.label} (${formatStorePrice(
              p.price + (v.priceDelta ?? 0),
              currency,
              false
            )})`
        ),
      })),
      shippingMethods: activeShipping.map((s) => ({
        name: s.name,
        carrier: s.carrier,
        eta: s.eta,
      })),
      cartCount,
      cartSubtotalFormatted: formatStorePrice(cartSubtotalInr, currency, true),
      cartItems: cart.map(
        (c) =>
          `${c.quantity}x ${c.name} (${c.variantLabel}) @ ${formatStorePrice(
            c.price,
            currency,
            false
          )}`
      ),
      upiId: contactConfig?.upiId || 'meviqueindia@upi',
      socialHandle: contactConfig?.socialHandle || 'meviqueindia',
      hasWhatsapp: Boolean(contactConfig?.whatsappNumber),
    };
  }, [products, shippingMethods, cart, currency, contactConfig]);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historySnapshot = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const apiBase = (
        (import.meta.env.VITE_API_BASE_URL as string | undefined) || ''
      ).replace(/\/$/, '');
      const response = await fetch(`${apiBase}/api/assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        credentials: 'same-origin',
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          storeContext: liveStoreContext,
        }),
      });

      const rawText = await response.text();
      let data: { reply?: string; error?: string } | null = null;
      try {
        data = JSON.parse(rawText) as { reply?: string; error?: string };
      } catch {
        data = null;
      }

      if (!data) {
        const looksLikeHtml =
          rawText.trimStart().toLowerCase().startsWith('<!doctype') ||
          rawText.trimStart().toLowerCase().startsWith('<html');
        if (looksLikeHtml) {
          throw new Error(
            'Meviyo AI server returned an HTML page instead of JSON. Please refresh (or republish if using the shared link) and try again.'
          );
        }
        throw new Error(
          `Unexpected response from assistant server (HTTP ${response.status}). Please try again.`
        );
      }

      if (!response.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach Meviyo right now.');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply as string,
        },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Meviyo had a small hiccup. Please try sending your question again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      const prompt = pendingPrompt;
      onConsumePendingPrompt();
      void sendMessage(prompt);
    }
  }, [isOpen, pendingPrompt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleResetChat = () => {
    if (loading) return;
    setErrorMsg(null);
    setMessages([WELCOME_MESSAGE]);
  };

  return (
    <div className="fixed right-5 bottom-5 z-40 print:hidden">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-label="Meviyo Cute Care Assistant"
            className="mb-3 flex h-[500px] max-h-[76vh] w-[calc(100vw-2.5rem)] max-w-[375px] flex-col overflow-hidden rounded-2xl border border-[#ECCAD8] bg-white shadow-xl"
          >
            {/* Cozy Pastel Header */}
            <div className="flex items-center justify-between border-b border-[#F2D4E0] bg-gradient-to-r from-[#FCE7EF] via-[#FDF6FA] to-[#F3ECFB] px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#F0C8D9] bg-white shadow-xs">
                  <CuteMeviyoMascot size={40} />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display text-base font-semibold text-[#16225B]">
                      Meviyo
                    </h3>
                    <Sparkles className="h-3.5 w-3.5 text-[#D89B43]" aria-hidden="true" />
                  </div>
                  <p className="text-[11px] text-[#6B4A5B]">
                    Cute MEVIQUE Girl · Period, Baby &amp; Order Help
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {messages.length > 1 && (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    disabled={loading}
                    title="Start a fresh chat"
                    aria-label="Clear chat history"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#6B4A5B] hover:bg-white hover:text-[#16225B] disabled:opacity-45 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close Meviyo assistant"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/80 text-[#543746] hover:bg-white hover:text-[#16225B] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#FDF9FB] p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#F0C8D9] bg-white">
                      <CuteMeviyoMascot size={26} />
                    </span>
                  )}
                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'rounded-br-sm bg-[#8E1742] text-white'
                        : 'rounded-bl-sm border border-[#EAD6DF] bg-white text-[#3F2936] shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-end gap-2 justify-start">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#F0C8D9] bg-white">
                    <CuteMeviyoMascot size={26} />
                  </span>
                  <div className="rounded-2xl rounded-bl-sm border border-[#EAD6DF] bg-white px-3.5 py-2.5 text-xs text-[#7B5B6B]">
                    Meviyo is thinking gently...
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl border border-[#EBC0CB] bg-[#FFF2F5] px-3 py-2 text-xs text-[#8E1742]">
                  {errorMsg}
                </div>
              )}

              {messages.length <= 2 && !loading && (
                <div className="pt-1">
                  <p className="mb-2 text-[11px] font-medium text-[#7B5B6B]">
                    Ask Meviyo anything:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {STARTER_PROMPTS.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void sendMessage(q)}
                        className="rounded-full border border-[#EAD6DF] bg-white px-3 py-1.5 text-left text-[11px] font-medium text-[#16225B] transition-colors hover:border-[#C87D9C] hover:bg-[#FCEEF3] cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#EAD6DF] bg-white p-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Meviyo any question (EN / Hindi)..."
                aria-label="Ask Meviyo a question"
                disabled={loading}
                className="min-h-[38px] flex-1 rounded-full border border-[#E5CED8] bg-[#FDF7F9] px-3.5 text-xs text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message to Meviyo"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8E1742] text-white transition-colors hover:bg-[#701033] disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cute Girl Floating Launcher */}
      <motion.button
        whileHover={{ y: -3, scale: 1.03 }}
        whileTap={{ scale: 0.95 }}
        type="button"
        onClick={() => onOpenChange(!isOpen)}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Minimize Meviyo assistant' : 'Open Meviyo cute assistant'}
        className="animate-cozy-float-slow inline-flex items-center gap-2.5 rounded-full border border-[#F0C8D9] bg-gradient-to-r from-[#FCEEF3] via-white to-[#F4EBFA] py-1.5 pr-4 pl-2 shadow-lg transition-shadow hover:shadow-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8E1742]"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#F2D4E0] bg-white">
          <CuteMeviyoMascot size={36} />
        </span>
        <span className="text-left">
          <span className="block text-xs font-semibold text-[#16225B] whitespace-nowrap">
            {isOpen ? 'Close Meviyo' : 'Ask Meviyo'}
          </span>
          <span className="block text-[10px] text-[#8E1742] whitespace-nowrap">
            Cute Care Girl
          </span>
        </span>
      </motion.button>
    </div>
  );
};
