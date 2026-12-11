import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  HeartPulse,
  MessageCircleHeart,
  Stethoscope,
  X,
} from 'lucide-react';

export interface BlogArticle {
  id: string;
  topic: 'rash-care' | 'night-flow' | 'ph-comfort' | 'cycle-basics';
  topicLabel: string;
  readTime: string;
  advisorTitle: string;
  title: string;
  summary: string;
  keyTakeaways: string[];
  gynecologistGuidance: string[];
  whenToSeeDoctor: string;
  cardBg: string;
  borderColor: string;
}

const BLOG_TOPICS: { id: 'all' | BlogArticle['topic']; label: string }[] = [
  { id: 'all', label: 'All Guides' },
  { id: 'rash-care', label: 'Sensitive Skin & Rash' },
  { id: 'night-flow', label: 'Overnight & Heavy Flow' },
  { id: 'ph-comfort', label: 'pH & Daily Comfort' },
  { id: 'cycle-basics', label: 'Cycle & Teen Care' },
];

const ARTICLES: BlogArticle[] = [
  {
    id: 'pad-rash-prevention',
    topic: 'rash-care',
    topicLabel: 'Sensitive Skin',
    readTime: '4 min read',
    advisorTitle: 'Gynecologist Hygiene Principle',
    title: 'Why Pad Rash Happens & How Breathable Cotton Prevents It',
    summary:
      'Friction, trapped humidity, and synthetic fragrances are the top triggers of period skin irritation. Here is how dermatologists and gynecologists recommend keeping delicate skin calm.',
    keyTakeaways: [
      'Change your sanitary pad every 4–6 hours, even on lighter days, so moisture cannot stay pressed against skin.',
      'Choose fragrance-free, chlorine-free cottony top sheets rather than plastic-feeling perfumed liners.',
      'Wear breathable 100% cotton underwear to reduce heat and friction along the bikini line.',
    ],
    gynecologistGuidance: [
      'What Gynecologists Say: Most menstrual chafing and contact dermatitis clear quickly when synthetic perfumes, dyes, and trapped dampness are removed from your routine.',
      'Look for pads labeled dermatologically tested with soft airflow channels—like MEVIQUE XL 280mm—so airflow circulates while absorbing flow rapidly away from skin.',
      'After bathing, pat the intimate area gently dry with a clean soft towel before applying a fresh pad.',
    ],
    whenToSeeDoctor:
      'Consult a gynecologist if a rash lasts more than 3 days after your period ends, blisters, or comes with intense itching or burning.',
    cardBg: 'bg-[#FCEEF3]/65',
    borderColor: 'border-[#F2D4E0]',
  },
  {
    id: 'overnight-heavy-flow',
    topic: 'night-flow',
    topicLabel: 'Overnight Care',
    readTime: '4 min read',
    advisorTitle: 'OB-GYN Sleep & Flow Guide',
    title: 'Sleeping Through Heavy Flow Nights Without Leaks or Soreness',
    summary:
      'Tossing and turning during heavy cycle nights disrupts rest. Learn proper pad length selection, leak-guard positioning, and morning hygiene habits.',
    keyTakeaways: [
      'Use an extra-long 320mm XXL overnight pad with wide back coverage and dual side leak barriers.',
      'Wear snug-fitting cotton briefs at night so wings stay anchored comfortably as you shift sleep positions.',
      'Always swap to a fresh morning pad right upon waking to protect sensitive skin pH.',
    ],
    gynecologistGuidance: [
      'What Gynecologists Say: High-absorbency overnight pads are safe for 8–12 hours of uninterrupted sleep when the top sheet pulls fluid downward rapidly to stay touch-dry.',
      'Sleeping on your side with knees gently bent can reduce lower-back cramp pressure while keeping full contact with the pad.',
      'Pair warm chamomile tea or a mild warm water bottle on the lower abdomen for gentle muscle relaxation.',
    ],
    whenToSeeDoctor:
      'Seek medical evaluation if you consistently soak through an XXL pad every 1–2 hours for several hours straight or pass large clots frequently.',
    cardBg: 'bg-[#EEF1FA]/75',
    borderColor: 'border-[#D5DCF2]',
  },
  {
    id: 'ph-balance-intimate-care',
    topic: 'ph-comfort',
    topicLabel: 'pH & Hygiene',
    readTime: '3 min read',
    advisorTitle: 'Women’s Wellness Guidance',
    title: 'Protecting Natural Vaginal pH During Menstruation',
    summary:
      'Menstrual blood slightly raises local pH, making sensitive skin more reactive to scented washes. Simple water cleansing keeps healthy flora balanced.',
    keyTakeaways: [
      'Wash the external vulva gently with plain lukewarm water once or twice daily; skip harsh antibacterial soaps or douching.',
      'Avoid scented sprays, powders, or dyed wipes that disrupt healthy skin barrier bacteria.',
      'Wipe front-to-back consistently to prevent transferring bacteria.',
    ],
    gynecologistGuidance: [
      'What Gynecologists Say: The vagina cleans itself naturally inside; intimate hygiene during periods only needs gentle external rinsing with lukewarm water.',
      'Using zero-chemical, unbleached pads keeps sensitive skin calm and prevents the dry tightness caused by harsh surfactants.',
      'Carry individually sealed pouches (such as Sakura Travel Pouches) so every fresh pad stays hygienic in purses or backpacks.',
    ],
    whenToSeeDoctor:
      'See a doctor promptly if you notice a strong unusual odor, persistent itching, fever, or pelvic tenderness outside normal cramps.',
    cardBg: 'bg-[#EFF8F2]/75',
    borderColor: 'border-[#CFEAD9]',
  },
  {
    id: 'first-period-and-cycle-tracking',
    topic: 'cycle-basics',
    topicLabel: 'Cycle Essentials',
    readTime: '5 min read',
    advisorTitle: 'Adolescent & Family Care',
    title: 'Complete Cycle Guide: Flow Colors, Cramps & Sensitive Care',
    summary:
      'Understand what normal period length, flow shades, and cycle timing look like—from bright red active days to brown end-of-cycle spotting.',
    keyTakeaways: [
      'A typical cycle spans 21–35 days (28 days average) with bleeding lasting 3–7 days.',
      'Bright red blood reflects brisk flow, while dark red or brown blood simply means slower, oxidized flow at the start or end.',
      'Keep a mini pouch with 2–3 sealed pads in school, office, or travel bags for stress-free confidence.',
    ],
    gynecologistGuidance: [
      'What Gynecologists Say: Irregular timing during the first 1–2 years after menarche is very common as hormones settle into a steady rhythm.',
      'Iron-rich foods (spinach, dates, lentils), steady hydration, and gentle stretches help restore energy on heavier days.',
      'For postpartum moms or new parents, choosing ultra-gentle, chlorine-free pads and Mevo+ breathable diapers protects both mom and baby skin together.',
    ],
    whenToSeeDoctor:
      'Check in with a gynecologist if cycles disappear for over 3 months, last longer than 8 days regularly, or cause pain that disrupts school or work.',
    cardBg: 'bg-[#F5EEF9]/75',
    borderColor: 'border-[#E4D4EE]',
  },
];

interface SensitiveSkinBlogSectionProps {
  onOpenAssistantWithPrompt?: (prompt: string) => void;
}

export const SensitiveSkinBlogSection: React.FC<SensitiveSkinBlogSectionProps> = ({
  onOpenAssistantWithPrompt,
}) => {
  const [activeTopic, setActiveTopic] = useState<'all' | BlogArticle['topic']>('all');
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  const visibleArticles = useMemo(() => {
    if (activeTopic === 'all') return ARTICLES;
    return ARTICLES.filter((a) => a.topic === activeTopic);
  }, [activeTopic]);

  return (
    <section
      id="sensitive-skin"
      className="border-b border-[#EAD6DF] bg-white py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
              <Stethoscope className="h-4 w-4" aria-hidden="true" />
              <span>Sensitive Skin · What Gynecologists Say</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#16225B] md:text-4xl text-balance">
              Sensitive Skin &amp; Period Care Blog
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#543746]">
              Explore doctor-informed guidance on preventing pad rashes, heavy overnight comfort, natural pH care, and every period question you want answered safely.
            </p>
          </div>

          {onOpenAssistantWithPrompt && (
            <button
              type="button"
              onClick={() =>
                onOpenAssistantWithPrompt(
                  'I have sensitive skin during periods. What tips and pads are best?'
                )
              }
              className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-full border border-[#F0C8D9] bg-[#FCEEF3] px-4 py-2 text-xs font-semibold text-[#8E1742] whitespace-nowrap transition-colors hover:bg-[#F7DCE7] cursor-pointer lg:self-auto"
            >
              <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
              <span>Ask Meviyo</span>
            </button>
          )}
        </div>

        {/* Topic Tabs */}
        <div
          role="tablist"
          aria-label="Filter Sensitive Skin blog topics"
          className="mt-7 flex flex-wrap items-center gap-2 border-b border-[#F2E2E9] pb-5"
        >
          {BLOG_TOPICS.map((t) => {
            const active = activeTopic === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTopic(t.id)}
                className={`min-h-[38px] rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#16225B] text-white'
                    : 'bg-[#F8ECF1] text-[#543746] hover:bg-[#F2DCE5] hover:text-[#16225B]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Blog Cards */}
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {visibleArticles.map((article) => (
            <motion.article
              key={article.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => setSelectedArticle(article)}
              className={`group flex cursor-pointer flex-col justify-between rounded-2xl border ${article.borderColor} ${article.cardBg} p-6 transition-shadow hover:shadow-md`}
            >
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]">
                  {article.topicLabel} · {article.advisorTitle} · {article.readTime}
                </p>

                <h3 className="mt-2.5 font-display text-xl font-semibold leading-snug text-[#16225B] group-hover:text-[#8E1742] transition-colors">
                  {article.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#543746]">
                  {article.summary}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-black/5 pt-3.5 text-xs text-[#4E3543]">
                  {article.keyTakeaways.slice(0, 2).map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2D754D]"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-4 text-xs font-semibold text-[#16225B]">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#8E1742]" aria-hidden="true" />
                  Read Full Guide
                </span>
                <ArrowRight
                  className="h-4 w-4 text-[#8E1742] transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </motion.article>
          ))}
        </div>

        <p className="mt-6 text-xs text-[#7B5B6B]">
          Educational Wellness Note: Guides reflect general OB-GYN menstrual hygiene recommendations and are not a substitute for personal medical advice from your gynecologist.
        </p>
      </div>

      {/* Article Reader Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#16225B]/45 p-4 backdrop-blur-xs"
            onClick={() => setSelectedArticle(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.22 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="blog-modal-title"
              className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EAD6DF] bg-white p-6 shadow-xl md:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedArticle(null)}
                aria-label="Close guide"
                className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAD6DF] bg-[#FDF7F9] text-[#543746] hover:text-[#16225B] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8E1742]">
                {selectedArticle.topicLabel} · {selectedArticle.advisorTitle} ·{' '}
                {selectedArticle.readTime}
              </p>

              <h3
                id="blog-modal-title"
                className="mt-2 pr-10 font-display text-2xl font-semibold text-[#16225B] md:text-3xl"
              >
                {selectedArticle.title}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#543746]">
                {selectedArticle.summary}
              </p>

              <div className="mt-6 rounded-xl border border-[#F2D4E0] bg-[#FCEEF3]/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8E1742]">
                  Key Care Checklist
                </p>
                <ul className="mt-2.5 space-y-2 text-sm text-[#4E3543]">
                  {selectedArticle.keyTakeaways.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#2D754D]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-3">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#16225B]">
                  <Stethoscope className="h-4 w-4 text-[#8E1742]" aria-hidden="true" />
                  <span>What Gynecologists Say</span>
                </p>
                {selectedArticle.gynecologistGuidance.map((para) => (
                  <p key={para} className="text-sm leading-relaxed text-[#4E3543]">
                    {para}
                  </p>
                ))}
              </div>

              <div className="mt-6 rounded-xl border border-[#D5DCF2] bg-[#EEF1FA]/70 p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16225B]">
                  <HeartPulse className="h-4 w-4 text-[#8E1742]" aria-hidden="true" />
                  <span>When to Consult Your Doctor</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E3543]">
                  {selectedArticle.whenToSeeDoctor}
                </p>
              </div>

              {onOpenAssistantWithPrompt && (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAD6DF] pt-5">
                  <span className="text-xs text-[#6B4A5B]">
                    Have a question about your cycle or sensitive skin?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const title = selectedArticle.title;
                      setSelectedArticle(null);
                      onOpenAssistantWithPrompt(
                        `Tell me more about: ${title}`
                      );
                    }}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#8E1742] px-4 py-2 text-xs font-medium text-white hover:bg-[#701033] cursor-pointer"
                  >
                    <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
                    <span>Ask Meviyo About This</span>
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
