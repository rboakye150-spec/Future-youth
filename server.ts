import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '128kb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const chatHistoryItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().min(1).max(1500),
});

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(600),
  history: z.array(chatHistoryItemSchema).max(10).optional().default([]),
  context: z.object({
    bandName: z.string().max(120).optional().default('Future Youth Band'),
    currency: z.string().max(12).optional().default('GH₵'),
    ownerName: z.string().max(120).optional().default(''),
    phone: z.string().max(50).optional().default(''),
    whatsappNumber: z.string().max(50).optional().default(''),
    email: z.string().max(160).optional().default(''),
    location: z.string().max(200).optional().default(''),
    aboutStory: z.string().max(2000).optional().default(''),
    mission: z.string().max(800).optional().default(''),
    vision: z.string().max(800).optional().default(''),
    musicStyle: z.string().max(500).optional().default(''),
    eventTypes: z.string().max(500).optional().default(''),
    bookingInstructions: z.string().max(1200).optional().default(''),
    allowCustomQuote: z.boolean().optional().default(true),
    services: z
      .array(
        z.object({
          name: z.string().max(120),
          description: z.string().max(800).optional().default(''),
          defaultPrice: z.number().nonnegative(),
          pricingMethod: z.enum(['fixed', 'per_day', 'per_hour', 'custom']),
          includedItems: z.array(z.string().max(200)).max(15).optional().default([]),
          notes: z.string().max(400).optional().default(''),
        }),
      )
      .max(30)
      .optional()
      .default([]),
    packages: z
      .array(
        z.object({
          name: z.string().max(120),
          description: z.string().max(800).optional().default(''),
          price: z.number().nonnegative(),
          pricingMethod: z.enum(['fixed', 'per_day', 'per_hour', 'custom']),
          includedItems: z.array(z.string().max(200)).max(15).optional().default([]),
          notes: z.string().max(400).optional().default(''),
        }),
      )
      .max(40)
      .optional()
      .default([]),
    faqs: z
      .array(
        z.object({
          question: z.string().max(260),
          answer: z.string().max(1200),
        }),
      )
      .max(40)
      .optional()
      .default([]),
    knowledge: z
      .array(
        z.object({
          title: z.string().max(120),
          content: z.string().max(1600),
        }),
      )
      .max(30)
      .optional()
      .default([]),
  }),
});

function formatPricing(amount: number, method: string, currency: string): string {
  if (method === 'custom') return 'Custom quote (price confirmed by owner)';
  const formatted = `${currency}${amount.toLocaleString('en-US')}`;
  if (method === 'per_day') return `${formatted} per day`;
  if (method === 'per_hour') return `${formatted} per hour`;
  return `${formatted} (fixed price)`;
}

function buildSystemInstruction(ctx: z.infer<typeof chatRequestSchema>['context']): string {
  const serviceLines = ctx.services.length
    ? ctx.services
        .map((s) => {
          const items = s.includedItems.length ? ` | Includes: ${s.includedItems.join(', ')}` : '';
          const note = s.notes ? ` | Note: ${s.notes}` : '';
          return `- ${s.name}: ${formatPricing(s.defaultPrice, s.pricingMethod, ctx.currency)}. ${s.description}${items}${note}`;
        })
        .join('\n')
    : 'No active services listed.';

  const packageLines = ctx.packages.length
    ? ctx.packages
        .map((p) => {
          const items = p.includedItems.length ? ` | Includes: ${p.includedItems.join(', ')}` : '';
          return `- ${p.name}: ${formatPricing(p.price, p.pricingMethod, ctx.currency)}. ${p.description}${items}`;
        })
        .join('\n')
    : 'None beyond the standard services above.';

  const faqLines = ctx.faqs.length
    ? ctx.faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')
    : 'No FAQs provided yet.';

  const knowledgeLines = ctx.knowledge.length
    ? ctx.knowledge.map((k) => `[${k.title}]: ${k.content}`).join('\n')
    : 'None.';

  return [
    `You are the "Band Assistant" for ${ctx.bandName}.`,
    `Your ONLY source of truth is the LIVE WEBSITE DATA provided below.`,
    ``,
    `STRICT RULES:`,
    `1. Never invent, guess, or estimate prices, services, discounts, availability on specific dates, policies, phone numbers, email addresses, or booking confirmations.`,
    `2. Customers do NOT need an account, username, password, or login to book the band or apply to join the band.`,
    `3. Submitting a booking is a REQUEST only (initial status: Pending). Only the band owner confirms availability and finalizes the booking.`,
    `4. For per-day services (such as Funeral), explain the simple multiplication rule using the exact current rate shown below (e.g., days x rate).`,
    `5. If the user asks about something NOT answered in the data below (including whether a specific date is available), respond EXACTLY with: "I don't have that information. Please contact the band owner directly on WhatsApp."`,
    `6. Keep answers clear, warm, concise (2-4 short sentences), and easy to read on a mobile phone.`,
    `7. Use plain text without markdown tables or code blocks.`,
    ``,
    `--- LIVE WEBSITE DATA ---`,
    `Band Name: ${ctx.bandName}`,
    `Currency: ${ctx.currency}`,
    `Owner Name: ${ctx.ownerName || 'Not yet published'}`,
    `Phone: ${ctx.phone || 'Not yet published'}`,
    `WhatsApp: ${ctx.whatsappNumber || 'Not yet published'}`,
    `Email: ${ctx.email || 'Not yet published'}`,
    `Location: ${ctx.location || 'Not yet published'}`,
    `Music Style: ${ctx.musicStyle || 'Not yet published'}`,
    `Event Types: ${ctx.eventTypes || 'Not yet published'}`,
    `Custom Quote Option Enabled: ${ctx.allowCustomQuote ? 'Yes' : 'No'}`,
    `About: ${ctx.aboutStory || 'Not yet published'}`,
    `Mission: ${ctx.mission || 'Not yet published'}`,
    `Vision: ${ctx.vision || 'Not yet published'}`,
    `Booking Instructions: ${ctx.bookingInstructions || 'Click Book Us, select a service, fill in your event details, and submit your request. No account is needed.'}`,
    ``,
    `SERVICES:`,
    serviceLines,
    ``,
    `PACKAGES:`,
    packageLines,
    ``,
    `FREQUENTLY ASKED QUESTIONS:`,
    faqLines,
    ``,
    `ADDITIONAL BAND KNOWLEDGE:`,
    knowledgeLines,
    ``,
    `HOW TO JOIN THE BAND:`,
    `Visitors who are musicians, singers, or event crew can click "Join the Band" and submit the guest application form (no account required). They receive an application reference number (APP-YYYY-XXXX) and the owner reviews every application.`,
  ].join('\n');
}

app.post('/api/chat', async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please send a valid message.' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'The Band Assistant is temporarily unavailable. Please contact the band owner directly on WhatsApp.',
    });
    return;
  }

  const { message, history, context } = parsed.data;
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  try {
    const conversationPrompt =
      history.length > 0
        ? [
            ...history.map((item) => `${item.role === 'user' ? 'Visitor' : 'Band Assistant'}: ${item.text}`),
            `Visitor: ${message}`,
          ].join('\n')
        : message;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: conversationPrompt,
      system_instruction: buildSystemInstruction(context),
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.json({
        reply: "I don't have that information. Please contact the band owner directly on WhatsApp.",
      });
      return;
    }

    res.json({ reply });
  } catch (err) {
    const messageText = err instanceof Error ? err.message : 'Unable to reach AI service.';
    console.error('Band Assistant API error:', messageText);
    res.status(502).json({
      error: 'Unable to get a response right now. Please contact the band owner directly on WhatsApp.',
    });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Future Youth Band server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
