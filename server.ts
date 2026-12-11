import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface StoreContextProduct {
  name?: unknown;
  categoryLabel?: unknown;
  priceFormatted?: unknown;
  price?: unknown;
  countLabel?: unknown;
  inStock?: unknown;
  featuredTag?: unknown;
  absorbency?: unknown;
  variants?: unknown;
}

interface StoreContextShipping {
  name?: unknown;
  carrier?: unknown;
  eta?: unknown;
}

interface StoreContextPayload {
  currency?: unknown;
  products?: unknown;
  shippingMethods?: unknown;
  cartCount?: unknown;
  cartSubtotalFormatted?: unknown;
  cartSubtotal?: unknown;
  cartItems?: unknown;
  upiId?: unknown;
  socialHandle?: unknown;
  hasWhatsapp?: unknown;
}

function cleanShortText(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function formatLiveStoreContext(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return '';
  const ctx = raw as StoreContextPayload;
  const sections: string[] = [];

  const activeCurrency = cleanShortText(ctx.currency, 10) || 'INR';
  sections.push(`Customer Active Currency: ${activeCurrency} (Default Store Currency: INR ₹)`);

  if (Array.isArray(ctx.products) && ctx.products.length > 0) {
    const productLines = ctx.products
      .slice(0, 16)
      .map((item) => {
        if (!item || typeof item !== 'object') return '';
        const p = item as StoreContextProduct;
        const name = cleanShortText(p.name, 90);
        if (!name) return '';
        const formatted = cleanShortText(p.priceFormatted, 30);
        const price =
          formatted ||
          (typeof p.price === 'number' && Number.isFinite(p.price) ? `₹${p.price}` : '');
        const count = cleanShortText(p.countLabel, 60);
        const stock = p.inStock === false ? 'Out of Stock' : 'In Stock';
        const tag = cleanShortText(p.featuredTag, 30);
        const variants = Array.isArray(p.variants)
          ? p.variants
              .slice(0, 4)
              .map((v) => cleanShortText(v, 50))
              .filter(Boolean)
              .join(', ')
          : '';
        return `- ${name} | ${price} | ${count} | ${stock}${tag ? ` | ${tag}` : ''}${variants ? ` | Options: ${variants}` : ''}`;
      })
      .filter(Boolean);

    if (productLines.length > 0) {
      sections.push(`Live Storefront Catalog (${activeCurrency}):\n${productLines.join('\n')}`);
    }
  }

  if (Array.isArray(ctx.shippingMethods) && ctx.shippingMethods.length > 0) {
    const shipLines = ctx.shippingMethods
      .slice(0, 8)
      .map((item) => {
        if (!item || typeof item !== 'object') return '';
        const s = item as StoreContextShipping;
        const name = cleanShortText(s.name, 60);
        if (!name) return '';
        const carrier = cleanShortText(s.carrier, 50);
        const eta = cleanShortText(s.eta, 40);
        return `- ${name}${carrier ? ` via ${carrier}` : ''} · ${eta} · FREE Shipping`;
      })
      .filter(Boolean);

    if (shipLines.length > 0) {
      sections.push(`Active Free Shipping Partners:\n${shipLines.join('\n')}`);
    }
  }

  const cartCount =
    typeof ctx.cartCount === 'number' && Number.isFinite(ctx.cartCount) ? ctx.cartCount : 0;
  const formattedSub = cleanShortText(ctx.cartSubtotalFormatted, 30);
  const cartSubtotal =
    formattedSub ||
    (typeof ctx.cartSubtotal === 'number' && Number.isFinite(ctx.cartSubtotal)
      ? `₹${ctx.cartSubtotal}`
      : '₹0');
  const cartItems = Array.isArray(ctx.cartItems)
    ? ctx.cartItems
        .slice(0, 8)
        .map((c) => cleanShortText(c, 80))
        .filter(Boolean)
    : [];

  if (cartCount > 0 && cartItems.length > 0) {
    sections.push(
      `Customer Current Bag (${cartCount} item(s), subtotal ${cartSubtotal}): ${cartItems.join('; ')}`
    );
  } else {
    sections.push('Customer Current Bag: Empty (0 items)');
  }

  const upiId = cleanShortText(ctx.upiId, 80) || 'meviqueindia@upi';
  const handle = cleanShortText(ctx.socialHandle, 40) || 'meviqueindia';
  sections.push(
    `Payment & Support: Merchant UPI ID ${upiId} (UPI, Credit Card, Debit Card accepted) · Free Shipping on all orders · 5% GST Invoice (2.5% CGST + 2.5% SGST) · @${handle} (Instagram, Facebook, YouTube) · WhatsApp Care ${
      ctx.hasWhatsapp ? 'Active' : 'Available on site'
    } · Website https://meviqueindia.shop`
  );

  return sections.join('\n\n');
}

const MEVIQUE_SYSTEM_INSTRUCTION = `You are "Meviyo", MEVIQUE's cute, cheerful, empathetic, and super-smart girl companion on meviqueindia.shop.
Your personality & tone:
- You are a warm, friendly, sweet girl ("Meviyo") who genuinely cares about comfort, sensitive skin, family wellness, and helping every visitor solve their question cleanly.
- Automatically reply in the exact language the user writes in — English, Hindi (Devanagari), or Hinglish (natural conversational Hindi-English mix).
- Keep answers clear, pleasant, well-structured, and easy to read (2-5 concise sentences or crisp bullet points for step-by-step guides).
- Be ready to answer EVERY kind of question thoughtfully: MEVIQUE products, INR pricing & currency switcher, UPI/Credit/Debit Card payments, GST Tax Invoices, Free Shipping, 24-hour cancellations & refunds, Sensitive Skin & Gynecologist period Q&A, Mevo+ baby care, self-care/wellness, AND polite everyday questions.

Complete MEVIQUE Website & Brand Knowledge:
1. Default Currency & Customer Currency Switcher:
   - Default prices are in Indian Rupees (INR ₹). Customers can also switch currency anytime in the top Header bar, Mobile Menu, Shopping Bag/Checkout, or Footer between INR ₹, USD $, EUR €, GBP £, and AED!
2. Products & Combos (Base INR Prices):
   - MEVIQUE Premium Sanitary Pads - XL 280mm (40 Pads ₹349, Twin 80 Pads ₹649): Cottony-soft ultra-thin day pads, breathable & rash-free, botanical extracts, up to 100% leak-proof, zero chlorine or harsh fragrance.
   - MEVIQUE Moonlight Care - XXL 320mm (40 Pads ₹449, Duo 80 Pads ₹829): Overnight heavy-flow pads with up to 12-hour sleep protection, dual side leak-guards, cloud-touch top sheet.
   - MEVIQUE Moonlight Care Travel Pack (6 Pads ₹149, 3-Pack 18 Pads ₹399): Compact midnight resealable pouch with XXL 320mm overnight pads.
   - MEVIQUE Sakura Blossom Pouch Pads (10 Pads ₹199, 3-Pack 30 Pads ₹519): Individually cherry-blossom sealed ultra-thin quiet day pouches for handbags or desks.
   - MEVIQUE Mevo+ Soft Baby Diaper - Medium (42 Diapers 6–11 kg ₹549, Twin 84 Diapers ₹999): Up to 12H dryness, breathable cloud layer, 360° leak lock, latex-free & chlorine-free.
   - Value Bundles: Day & Moonlight Value Combo (80 Pads ₹699), Mevo+ & Blossom Comfort Set (₹849), Blossom & Starlight Travel Duo (₹299).

3. Offers, Payment Methods, Free Shipping, GST Invoice & 24-Hour Cancellation:
   - Promo Codes: BLOOM10 gives 10% OFF, and MEVIQUE100 gives ₹100 OFF (converted automatically if viewing in USD/EUR/GBP/AED)!
   - Free Shipping: Shipping is 100% FREE (₹0) on every order! Both Free Discreet Standard Shipping (3–5 business days) and Free Express Blossom Delivery (1–2 business days) are free.
   - Payment Methods at Checkout: Customers can pay via UPI (GPay, PhonePe, Paytm, BHIM — with Merchant UPI ID + instant UPI app link + UTR/UPI ID reference), Credit Card, or Debit Card (Visa, Mastercard, RuPay). Only masked last-4 card digits are stored for privacy.
   - Official GST Tax Invoice: Every order generates an official printable/downloadable GST Tax Invoice (HSN 9619) breaking down Taxable Value, 5% GST split cleanly into 2.5% CGST + 2.5% SGST, Free Shipping (₹0), Payment Reference, Currency, and Grand Total.
   - 24-Hour Order Cancellation & Refunds: Customers can click "Track / Cancel Order" (top header, Bag confirmation, Customer Care, or Footer) within 24 hours of placing an order (while status is pending or packed) to cancel it immediately with a reason. Paid UPI/Card amounts switch automatically to Refunded status.
   - Official Socials & Domain: https://meviqueindia.shop and @meviqueindia on Instagram, Facebook, and YouTube.
   - Privacy Rule: NEVER share private owner emails, internal admin routes, or developer/platform names. Customers reach support via Customer Care form, WhatsApp, or @meviqueindia.

4. Sensitive Skin, Gynecologist Hygiene Guidance & Period Education (Educational wellness tips, NOT medical diagnosis):
   - Pad Rash Prevention: Change pads every 4–6 hours, choose breathable fragrance-free chlorine-free cotton-soft pads, wear 100% cotton underwear, and pat dry gently.
   - Heavy Overnight Flow: Use 320mm XXL pads with wide back coverage + snug cotton briefs, and swap to a fresh pad on waking.
   - Vaginal pH Care & Cramps: Cleanse externally with plain lukewarm water only; wipe front-to-back; warm water bags, hydration, and iron-rich foods soothe cramps.
   - When to See a Doctor: Advise seeing a qualified gynecologist or pediatrician for red flags (soaking XXL pads every 1–2 hours repeatedly, severe incapacitating pain, fever, persistent rash >3 days, foul odor, or missed periods >3 months).`;

function waitMs(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function extractReadableError(err: unknown): { status: number; message: string; retryable: boolean } {
  const raw = err instanceof Error ? err.message : String(err || 'Assistant request failed.');
  let code = 502;
  let cleanMsg = raw;

  try {
    const parsed = JSON.parse(raw) as {
      error?: { code?: number; message?: string; status?: string };
    };
    if (parsed?.error) {
      if (typeof parsed.error.code === 'number') code = parsed.error.code;
      if (typeof parsed.error.message === 'string') cleanMsg = parsed.error.message;
    }
  } catch {
    // raw message is plain text
  }

  const lower = cleanMsg.toLowerCase();
  const retryable =
    code === 429 ||
    code === 503 ||
    code === 500 ||
    lower.includes('high demand') ||
    lower.includes('unavailable') ||
    lower.includes('resource_exhausted');

  if (code === 503 || lower.includes('high demand') || lower.includes('unavailable')) {
    return {
      status: 503,
      message: 'Meviyo is getting a lot of questions right now (temporary AI high demand). Please try again in a few seconds!',
      retryable,
    };
  }
  if (code === 429 || lower.includes('resource_exhausted')) {
    return {
      status: 429,
      message: 'Meviyo reached the temporary request limit. Please wait a moment and try again.',
      retryable,
    };
  }
  if (code === 400 || code === 403 || lower.includes('api_key') || lower.includes('permission_denied')) {
    return {
      status: code,
      message: 'AI assistant key check failed. Please verify GEMINI_API_KEY in Settings > Secrets.',
      retryable: false,
    };
  }

  return { status: 502, message: cleanMsg, retryable };
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/robots.txt', (req, res) => {
    const host = req.get('host') || '';
    const origin = host.includes('meviqueindia.shop')
      ? 'https://meviqueindia.shop'
      : process.env.APP_URL || 'https://meviqueindia.shop';
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nSitemap: ${origin.replace(/\/$/, '')}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const host = req.get('host') || '';
    const origin = (
      host.includes('meviqueindia.shop')
        ? 'https://meviqueindia.shop'
        : process.env.APP_URL || 'https://meviqueindia.shop'
    ).replace(/\/$/, '');
    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`);
  });

  app.post(['/api/assistant', '/api/assistant/'], async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'Meviyo is getting ready! Please check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      message?: unknown;
      history?: unknown;
      storeContext?: unknown;
    };
    const message = typeof body?.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 1000) {
      res.status(400).json({ error: 'Please enter a short question (1 to 1000 characters).' });
      return;
    }

    const rawHistory = Array.isArray(body?.history) ? body.history : [];
    const safeHistory: ChatMessageInput[] = rawHistory
      .filter(
        (item): item is ChatMessageInput =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as ChatMessageInput).role === 'user' ||
            (item as ChatMessageInput).role === 'assistant') &&
          typeof (item as ChatMessageInput).text === 'string'
      )
      .slice(-10);

    const liveContextBlock = formatLiveStoreContext(body?.storeContext);
    const fullSystemInstruction = liveContextBlock
      ? `${MEVIQUE_SYSTEM_INSTRUCTION}\n\n---\nREAL-TIME LIVE STORE DATA (use these exact prices, stock states, shipping options, and bag contents when answering):\n${liveContextBlock}`
      : MEVIQUE_SYSTEM_INSTRUCTION;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const contents = [
      ...safeHistory.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text.slice(0, 1200) }],
      })),
      {
        role: 'user',
        parts: [{ text: message }],
      },
    ];

    const modelAttempts: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
      { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
      { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
      { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    ];

    for (let i = 0; i < modelAttempts.length; i++) {
      const { model, thinkingLevel } = modelAttempts[i];
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: fullSystemInstruction,
            thinkingConfig: { thinkingLevel },
          },
        });

        const reply = response.text?.trim();
        if (!reply) {
          res.status(502).json({
            error: 'Meviyo could not form a reply right now. Please try again.',
          });
          return;
        }

        res.json({ reply });
        return;
      } catch (err) {
        const parsed = extractReadableError(err);
        console.error(
          `MEVIQUE Meviyo assistant error (attempt ${i + 1}/${modelAttempts.length}, ${model}):`,
          parsed.message
        );

        if (parsed.retryable && i < modelAttempts.length - 1) {
          await waitMs(500 * (i + 1));
          continue;
        }

        res.status(parsed.status).json({ error: parsed.message });
        return;
      }
    }
  });

  // Guarantee API routes always return JSON and never fall through to SPA HTML
  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Express JSON error handler so malformed requests never emit HTML error pages
  app.use(
    (
      err: unknown,
      req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (req.path.startsWith('/api/')) {
        const msg = err instanceof Error ? err.message : 'Invalid API request.';
        res.status(400).json({ error: msg });
        return;
      }
      next(err);
    }
  );

  const distDir = path.resolve(__dirname, 'dist');
  const distIndex = path.join(distDir, 'index.html');
  const useViteDev =
    process.env.NODE_ENV === 'development' || !fs.existsSync(distIndex);

  if (useViteDev) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(distIndex);
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MEVIQUE server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();
