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

// Health check (also wakes up sleeping server hosts)
app.get('/api/health', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json({ ok: true, aiConfigured: Boolean(process.env.GEMINI_API_KEY) });
});

let cachedAiClient: GoogleGenAI | null = null;
let cachedAiKey = '';

function getGeminiClient(apiKey: string): GoogleGenAI {
  if (!cachedAiClient || cachedAiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedAiKey = apiKey;
  }
  return cachedAiClient;
}

const safeText = (maxLen: number, fallback = '') =>
  z
    .string()
    .nullish()
    .transform((v) => (typeof v === 'string' ? v.slice(0, maxLen) : fallback))
    .pipe(z.string())
    .default(fallback);

const chatHistoryItemSchema = z.object({
  role: z.enum(['user', 'assistant']),
  text: z.string().trim().min(1).transform((v) => v.slice(0, 1500)),
});

const chatRequestSchema = z.object({
  message: z.string().trim().min(1).max(600),
  history: z.array(chatHistoryItemSchema).max(12).optional().default([]),
  context: z
    .object({
      bandName: safeText(120, 'Future Youth Band'),
      currency: safeText(12, 'GH₵'),
      ownerName: safeText(120),
      phone: safeText(50),
      whatsappNumber: safeText(50),
      email: safeText(160),
      location: safeText(200),
      aboutStory: safeText(2000),
      mission: safeText(800),
      vision: safeText(800),
      musicStyle: safeText(500),
      eventTypes: safeText(500),
      bookingInstructions: safeText(1200),
      allowCustomQuote: z.boolean().optional().default(true),
      services: z
        .array(
          z.object({
            name: safeText(120, 'Service'),
            description: safeText(800),
            defaultPrice: z.coerce.number().nonnegative().catch(0),
            pricingMethod: z.enum(['fixed', 'per_day', 'per_hour', 'custom']).catch('fixed'),
            includedItems: z
              .array(z.string().transform((v) => v.slice(0, 200)))
              .max(15)
              .optional()
              .default([]),
            notes: safeText(400),
          }),
        )
        .max(30)
        .optional()
        .default([]),
      packages: z
        .array(
          z.object({
            name: safeText(120, 'Package'),
            description: safeText(800),
            price: z.coerce.number().nonnegative().catch(0),
            pricingMethod: z.enum(['fixed', 'per_day', 'per_hour', 'custom']).catch('fixed'),
            includedItems: z
              .array(z.string().transform((v) => v.slice(0, 200)))
              .max(15)
              .optional()
              .default([]),
            notes: safeText(400),
          }),
        )
        .max(40)
        .optional()
        .default([]),
      faqs: z
        .array(
          z.object({
            question: safeText(260),
            answer: safeText(1200),
          }),
        )
        .max(40)
        .optional()
        .default([]),
      knowledge: z
        .array(
          z.object({
            title: safeText(120),
            content: safeText(1600),
          }),
        )
        .max(30)
        .optional()
        .default([]),
    })
    .optional()
    .default({
      bandName: 'Future Youth Band',
      currency: 'GH₵',
      ownerName: '',
      phone: '',
      whatsappNumber: '',
      email: '',
      location: '',
      aboutStory: '',
      mission: '',
      vision: '',
      musicStyle: '',
      eventTypes: '',
      bookingInstructions: '',
      allowCustomQuote: true,
      services: [],
      packages: [],
      faqs: [],
      knowledge: [],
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

function buildConversationPrompt(
  message: string,
  history: { role: 'user' | 'assistant'; text: string }[],
): string {
  if (history.length === 0) return message;
  return [
    ...history.map((item) => `${item.role === 'user' ? 'Visitor' : 'Band Assistant'}: ${item.text}`),
    `Visitor: ${message}`,
  ].join('\n');
}

function classifyAiError(err: unknown): { status: number; message: string } {
  const messageText = err instanceof Error ? err.message : 'Unable to reach AI service.';
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(messageText)) {
    return {
      status: 429,
      message: 'The Band Assistant is busy right now. Please try again in a moment or contact the band owner on WhatsApp.',
    };
  }
  if (/403|PERMISSION_DENIED|API_KEY_INVALID/i.test(messageText)) {
    return {
      status: 503,
      message: 'The Band Assistant needs its server key checked in Settings > Secrets. Please contact the band owner on WhatsApp meanwhile.',
    };
  }
  return {
    status: 502,
    message: 'Unable to get a response right now. Please contact the band owner directly on WhatsApp.',
  };
}

app.post('/api/chat/stream', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    console.warn('Band Assistant stream validation error:', parsed.error.issues);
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
  const ai = getGeminiClient(apiKey);
  const conversationPrompt = buildConversationPrompt(message, history);
  const systemInstruction = buildSystemInstruction(context);

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let closed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      closed = true;
    }
  });

  const sendEvent = (payload: Record<string, unknown>) => {
    if (!closed && !res.writableEnded) {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    }
  };

  try {
    const stream = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: conversationPrompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'minimal',
      },
      stream: true,
      store: false,
    });

    let sentAny = false;
    for await (const event of stream) {
      if (closed) break;
      if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
        sentAny = true;
        sendEvent({ delta: event.delta.text });
      }
    }

    if (!sentAny && !closed) {
      sendEvent({
        delta: "I don't have that information. Please contact the band owner directly on WhatsApp.",
      });
    }
    sendEvent({ done: true });
  } catch (err) {
    const messageText = err instanceof Error ? err.message : 'Unable to reach AI service.';
    console.error('Band Assistant stream API error:', messageText);
    const classified = classifyAiError(err);
    sendEvent({ error: classified.message });
  } finally {
    if (!res.writableEnded) {
      res.end();
    }
  }
});

app.post('/api/chat', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    console.warn('Band Assistant validation error:', parsed.error.issues);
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
  const ai = getGeminiClient(apiKey);
  const conversationPrompt = buildConversationPrompt(message, history);
  const systemInstruction = buildSystemInstruction(context);

  const callAssistant = () =>
    ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: conversationPrompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'minimal',
      },
      store: false,
    });

  try {
    let interaction;
    try {
      interaction = await callAssistant();
    } catch (firstErr) {
      const msg = firstErr instanceof Error ? firstErr.message : '';
      if (/50\d|ECONNRESET|ETIMEDOUT|fetch failed|overloaded/i.test(msg)) {
        interaction = await callAssistant();
      } else {
        throw firstErr;
      }
    }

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
    const classified = classifyAiError(err);
    res.status(classified.status).json({ error: classified.message });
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
        res.setHeader('Cache-Control', 'no-cache');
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
