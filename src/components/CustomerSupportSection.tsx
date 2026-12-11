import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  HelpCircle,
  Instagram,
  MessageCircle,
  MessageCircleHeart,
  PackageSearch,
  Send,
  Share2,
  ShieldCheck,
  Truck,
  Youtube,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../services/storeService';
import { ShippingMethod, StoreContactConfig } from '../types/store';

interface CustomerSupportSectionProps {
  shippingMethods: ShippingMethod[];
  contactConfig: StoreContactConfig;
  onOpenMyOrders: () => void;
  onOpenAssistant: () => void;
  onNotifySupportSent?: (ticketId: string) => void;
}

const SUPPORT_FAQS = [
  {
    q: 'How can I track my order, cancel within 24 hours, or print my GST invoice?',
    a: 'Click "Track My Orders & 24h Cancel" right here or "Track / Cancel" in the top bar. You can view courier tracking, cancel eligible orders within 24 hours (with automatic refund status for UPI / Credit / Debit Card), and download your official GST tax invoice.',
  },
  {
    q: 'Are MEVIQUE pads & Mevo+ diapers safe for sensitive skin?',
    a: 'Yes. Every MEVIQUE pad and Mevo+ diaper uses breathable cotton-soft top sheets with zero harsh chlorine, no irritating fragrances, and dermatological testing.',
  },
  {
    q: 'How do hygiene returns or damaged-pack replacements work?',
    a: 'If any outer box arrives damaged or an item is missing, share your order number via Customer Care or WhatsApp and our team will arrange a priority replacement.',
  },
];

export const CustomerSupportSection: React.FC<CustomerSupportSectionProps> = ({
  shippingMethods,
  contactConfig,
  onOpenMyOrders,
  onOpenAssistant,
  onNotifySupportSent,
}) => {
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [topic, setTopic] = useState('Order & Delivery Status');
  const [message, setMessage] = useState('');
  const [ticketId, setTicketId] = useState<string | null>(null);

  const activeShipping = shippingMethods.filter((m) => m.active !== false);
  const socialHandle = contactConfig.socialHandle || 'meviqueindia';
  const whatsappHref = buildWhatsAppUrl(
    contactConfig.whatsappNumber,
    `Hi MEVIQUE India (@${socialHandle}), I need support with my order or sensitive skin product choice.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    const generatedId = `MVQ-CARE-${Math.floor(10000 + Math.random() * 89999)}`;
    setTicketId(generatedId);
    onNotifySupportSent?.(generatedId);
    setName('');
    setContactInfo('');
    setOrderRef('');
    setMessage('');
  };

  return (
    <section
      id="customer-care"
      className="border-b border-[#EAD6DF] bg-gradient-to-b from-[#FDF7F9] via-[#FAF1F6] to-[#F7ECF3] py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
            Customer Care &amp; Help Desk
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#16225B] md:text-4xl text-balance">
            Dedicated Customer Support &amp; Contact Us
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#543746]">
            Connect on WhatsApp, follow <strong>@{socialHandle}</strong> on social media, track or cancel orders within 24 hours, or send a direct support message below.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Quick Customer Self-Service, WhatsApp, Social & Delivery */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-[#EAD6DF] bg-white p-6">
              <h3 className="font-display text-lg font-semibold text-[#16225B]">
                Quick Customer Options
              </h3>

              <div className="mt-4 space-y-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-between rounded-xl border border-[#BFE8CD] bg-[#EEF9F1] p-4 text-left transition-colors hover:bg-[#E1F5E7]"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1E8E49] text-white">
                      <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#16225B]">
                        WhatsApp Support
                      </p>
                      <p className="text-xs text-[#2D754D]">
                        Instant order &amp; product help via WhatsApp
                      </p>
                    </div>
                  </div>
                </a>

                <button
                  type="button"
                  onClick={onOpenMyOrders}
                  className="flex w-full items-center justify-between rounded-xl border border-[#F2D4E0] bg-[#FCEEF3]/65 p-4 text-left transition-colors hover:bg-[#FCEEF3] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#8E1742]">
                      <PackageSearch className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#16225B]">
                        Track My Orders &amp; 24h Cancel
                      </p>
                      <p className="text-xs text-[#6B4A5B]">
                        Live courier tracking, refunds &amp; invoices
                      </p>
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onOpenAssistant}
                  className="flex w-full items-center justify-between rounded-xl border border-[#E4D4EE] bg-[#F5EEF9]/70 p-4 text-left transition-colors hover:bg-[#F5EEF9] cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#7B529E]">
                      <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#16225B]">
                        Chat with Meviyo Assistant
                      </p>
                      <p className="text-xs text-[#6B4A5B]">
                        Instant advice on pads, orders &amp; sensitive skin
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              {/* Official @meviqueindia Social Accounts */}
              <div className="mt-6 border-t border-[#F4E6EC] pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#16225B]">
                  Follow @{socialHandle}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-medium">
                  <a
                    href={`https://www.instagram.com/${socialHandle}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EAD6DF] bg-[#FDF7F9] py-2.5 text-[#16225B] transition-colors hover:border-[#C84B78] hover:bg-[#FCEEF3]"
                  >
                    <Instagram className="h-4 w-4 text-[#C84B78]" aria-hidden="true" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={`https://www.facebook.com/${socialHandle}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EAD6DF] bg-[#FDF7F9] py-2.5 text-[#16225B] transition-colors hover:border-[#3B5998] hover:bg-[#EEF1FA]"
                  >
                    <Share2 className="h-4 w-4 text-[#3B5998]" aria-hidden="true" />
                    <span>Facebook</span>
                  </a>
                  <a
                    href={`https://www.youtube.com/@${socialHandle}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-[#EAD6DF] bg-[#FDF7F9] py-2.5 text-[#16225B] transition-colors hover:border-[#D93025] hover:bg-[#FFF2F2]"
                  >
                    <Youtube className="h-4 w-4 text-[#D93025]" aria-hidden="true" />
                    <span>YouTube</span>
                  </a>
                </div>
              </div>

              {/* Active Delivery Options */}
              <div className="mt-6 border-t border-[#F4E6EC] pt-5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#16225B]">
                  <Truck className="h-4 w-4 text-[#8E1742]" aria-hidden="true" />
                  <span>Active Delivery Partners</span>
                </div>
                <ul className="mt-3 space-y-2 text-xs text-[#543746]">
                  {activeShipping.map((method) => (
                    <li
                      key={method.id}
                      className="flex items-center justify-between rounded-lg bg-[#FDF7F9] px-3 py-2"
                    >
                      <span className="font-medium text-[#16225B]">
                        {method.name}
                        {method.carrier ? ` · ${method.carrier}` : ''}
                      </span>
                      <span className="text-[#6B4A5B]">{method.eta}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Customer FAQs */}
            <div className="rounded-2xl border border-[#EAD6DF] bg-white p-6">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                <span>Common Customer Questions</span>
              </div>
              <div className="mt-4 divide-y divide-[#F4E6EC]">
                {SUPPORT_FAQS.map((item) => (
                  <div key={item.q} className="py-3 first:pt-0 last:pb-0">
                    <p className="text-xs font-semibold text-[#16225B]">{item.q}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#543746]">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Dedicated Contact Us Form */}
          <div className="rounded-2xl border border-[#EAD6DF] bg-white p-6 md:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F4E6EC] pb-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#16225B]">
                  Contact Us
                </h3>
                <p className="mt-0.5 text-xs text-[#6B4A5B]">
                  Send a message directly to MEVIQUE Customer Support — zero clutter, fast response.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D754D]">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Replies within 24 hrs</span>
              </span>
            </div>

            {ticketId && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 rounded-xl border border-[#CFEAD9] bg-[#EFF8F2] p-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#2D754D]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#16225B]">
                      Support Request Received ({ticketId})
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#4E3543]">
                      Thank you for reaching out to MEVIQUE Customer Care. Please keep your reference code <strong>{ticketId}</strong> handy while our support team reviews your request.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="support-name"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Your Name
                  </label>
                  <input
                    id="support-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ananya Sharma"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5CED8] bg-[#FDF7F9] px-3.5 text-sm text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="support-contact"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="support-contact"
                    type="text"
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder="Optional callback or WhatsApp number"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5CED8] bg-[#FDF7F9] px-3.5 text-sm text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="support-topic"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    How Can We Help?
                  </label>
                  <select
                    id="support-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5CED8] bg-[#FDF7F9] px-3.5 text-sm text-[#1A1A3A] focus:border-[#8E1742] focus:bg-white focus:outline-none"
                  >
                    <option>Order &amp; Delivery Status</option>
                    <option>24-Hour Order Cancellation / Refund</option>
                    <option>Sensitive Skin &amp; Pad Recommendation</option>
                    <option>Mevo+ Baby Diaper Sizing</option>
                    <option>Feedback &amp; Bulk Family Orders</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="support-order"
                    className="block text-xs font-semibold text-[#16225B]"
                  >
                    Order Number (Optional)
                  </label>
                  <input
                    id="support-order"
                    type="text"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    placeholder="e.g. MVQ-104210"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#E5CED8] bg-[#FDF7F9] px-3.5 text-sm text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="support-message"
                  className="block text-xs font-semibold text-[#16225B]"
                >
                  Your Message
                </label>
                <textarea
                  id="support-message"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your question, parcel update request, or product query..."
                  className="mt-1.5 w-full rounded-xl border border-[#E5CED8] bg-[#FDF7F9] p-3.5 text-sm text-[#1A1A3A] placeholder:text-[#967787] focus:border-[#8E1742] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="inline-flex items-center gap-1.5 text-xs text-[#6B4A5B]">
                  <ShieldCheck className="h-4 w-4 text-[#2D754D]" aria-hidden="true" />
                  <span>Discreet packaging &amp; private customer support</span>
                </p>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#8E1742] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#701033] cursor-pointer"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Send to Customer Care</span>
                </motion.button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
