import React, { useEffect, useRef, useState } from 'react';
import { MessageCircle, Send, X, Bot, ArrowRight } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { buildWhatsAppUrl } from '../utils/bandHelpers';
import type { PublicView } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface BandAssistantProps {
  onNavigate: (view: PublicView) => void;
}

export const BandAssistant: React.FC<BandAssistantProps> = ({ onNavigate }) => {
  const { settings, services, packages, faqs, chatbotKnowledge } = useBandData();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello! I'm the ${settings.bandName} Assistant. Ask me about our services, prices, funeral daily rates, how to book, or how to join the band.`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open, sending]);

  // Wake up the server in the background as soon as the chat panel opens
  useEffect(() => {
    if (!open) return;
    fetch('/api/health', { cache: 'no-store' }).catch(() => {
      // Ignore silent warm-up failures
    });
  }, [open]);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello, I would like to make an enquiry about the band.',
  );

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!rawText) setInput('');
    setSending(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 35000);
    const assistantId = `a_${Date.now()}`;

    try {
      const historyPayload = messages
        .filter((m) => m.id !== 'welcome' && m.text.trim().length > 0)
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.text.trim().slice(0, 1500) }));

      const activeServices = services.filter((s) => s.isActive);
      const activePackages = packages.filter((p) => p.isActive);
      const activeFaqs = faqs.filter((f) => f.isActive);
      const activeKb = chatbotKnowledge.filter((k) => k.isActive);

      const payload = JSON.stringify({
        message: text.slice(0, 600),
        history: historyPayload,
        context: {
          bandName: String(settings.bandName || 'Future Youth Band').slice(0, 120),
          currency: String(settings.currency || 'GH₵').slice(0, 12),
          ownerName: String(settings.ownerName || '').slice(0, 120),
          phone: String(settings.phone || '').slice(0, 50),
          whatsappNumber: String(settings.whatsappNumber || '').slice(0, 50),
          email: String(settings.email || '').slice(0, 160),
          location: String(settings.location || '').slice(0, 200),
          aboutStory: String(settings.aboutStory || '').slice(0, 2000),
          mission: String(settings.mission || '').slice(0, 800),
          vision: String(settings.vision || '').slice(0, 800),
          musicStyle: String(settings.musicStyle || '').slice(0, 500),
          eventTypes: String(settings.eventTypes || '').slice(0, 500),
          bookingInstructions: String(settings.bookingInstructions || '').slice(0, 1200),
          allowCustomQuote: Boolean(settings.allowCustomQuote),
          services: activeServices.slice(0, 30).map((s) => ({
            name: String(s.name || 'Service').slice(0, 120),
            description: String(s.description || '').slice(0, 800),
            defaultPrice: Number(s.defaultPrice) || 0,
            pricingMethod: s.pricingMethod || 'fixed',
            includedItems: Array.isArray(s.includedItems)
              ? s.includedItems.slice(0, 15).map((item) => String(item || '').slice(0, 200))
              : [],
            notes: String(s.notes || '').slice(0, 400),
          })),
          packages: activePackages.slice(0, 40).map((p) => ({
            name: String(p.name || 'Package').slice(0, 120),
            description: String(p.description || '').slice(0, 800),
            price: Number(p.price) || 0,
            pricingMethod: p.pricingMethod || 'fixed',
            includedItems: Array.isArray(p.includedItems)
              ? p.includedItems.slice(0, 15).map((item) => String(item || '').slice(0, 200))
              : [],
            notes: String(p.notes || '').slice(0, 400),
          })),
          faqs: activeFaqs.slice(0, 40).map((f) => ({
            question: String(f.question || '').slice(0, 260),
            answer: String(f.answer || '').slice(0, 1200),
          })),
          knowledge: activeKb.slice(0, 30).map((k) => ({
            title: String(k.title || '').slice(0, 120),
            content: String(k.content || '').slice(0, 1600),
          })),
        },
      });

      const streamRes = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
        body: payload,
      });

      const contentType = streamRes.headers.get('content-type') || '';

      if (streamRes.ok && contentType.includes('text/event-stream') && streamRes.body) {
        const reader = streamRes.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let inserted = false;
        let streamError = '';

        const updateMessage = (nextText: string) => {
          if (!inserted) {
            inserted = true;
            setMessages((prev) => [...prev, { id: assistantId, role: 'assistant', text: nextText }]);
          } else {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, text: nextText } : m)),
            );
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() || '';
          for (const block of events) {
            const line = block.split('\n').find((l) => l.startsWith('data:'));
            if (!line) continue;
            const jsonStr = line.slice(5).trim();
            if (!jsonStr) continue;
            try {
              const ev = JSON.parse(jsonStr) as { delta?: string; error?: string; done?: boolean };
              if (ev.delta) {
                accumulated += ev.delta;
                updateMessage(accumulated);
              }
              if (ev.error) {
                streamError = ev.error;
              }
            } catch {
              // Ignore malformed partial SSE chunk
            }
          }
        }

        if (streamError && !accumulated) {
          updateMessage(streamError);
        } else if (!accumulated) {
          updateMessage(
            "I don't have that information right now. Please contact the band owner directly on WhatsApp.",
          );
        }
        return;
      }

      // Fallback to standard JSON endpoint if streaming route is unavailable
      const fallbackRes =
        streamRes.status === 404
          ? await fetch('/api/chat', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              cache: 'no-store',
              signal: controller.signal,
              body: payload,
            })
          : streamRes;

      const rawText = await fallbackRes.text();
      let data: { reply?: string; error?: string } = {};
      try {
        data = JSON.parse(rawText) as { reply?: string; error?: string };
      } catch {
        data = {};
      }

      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          text: fallbackRes.ok
            ? data.reply ||
              "I don't have that information. Please contact the band owner directly on WhatsApp."
            : data.error ||
              "I don't have that information right now. Please contact the band owner directly on WhatsApp.",
        },
      ]);
    } catch (err) {
      const timedOut = err instanceof Error && err.name === 'AbortError';
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          text: timedOut
            ? 'The reply took too long on this connection. Please try again or contact the band owner directly on WhatsApp.'
            : "I couldn't connect right now. Please contact the band owner directly on WhatsApp.",
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setSending(false);
    }
  };

  const quickQuestions = [
    'What are your prices?',
    'How does funeral pricing work?',
    'Do I need an account to book?',
  ];

  return (
    <>
      {/* Floating bottom buttons — compact to respect mobile sticky height cap */}
      <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with the Owner on WhatsApp"
          className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-full bg-[#16A34A] text-white text-sm font-semibold shadow-lg shadow-stone-900/20 hover:bg-[#15803D] transition-colors whitespace-nowrap shrink-0"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close Band Assistant' : 'Open Band Assistant'}
          className="inline-flex items-center justify-center gap-2 h-12 px-4 rounded-full bg-[#141413] text-white text-sm font-semibold shadow-lg shadow-stone-900/25 hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0"
        >
          {open ? <X className="w-5 h-5" /> : <Bot className="w-5 h-5 text-amber-400" />}
          <span>{open ? 'Close' : 'Band Assistant'}</span>
        </button>
      </div>

      {/* Chat Panel */}
      {open && (
        <div
          className="fixed bottom-20 inset-x-3 sm:left-auto sm:right-4 sm:w-[390px] max-h-[75dvh] bg-white border border-stone-200 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-sheet-up"
          role="dialog"
          aria-label="Band Assistant"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3.5 bg-[#141413] text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-semibold leading-tight truncate">Band Assistant</h2>
                <p className="text-xs text-stone-300 truncate">{settings.bandName}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="w-10 h-10 flex items-center justify-center rounded-xl text-stone-300 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-stone-200 bg-stone-50 overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('book');
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] rounded-lg bg-[#141413] text-white text-xs font-medium whitespace-nowrap shrink-0 hover:bg-stone-800 transition-colors"
            >
              Book the Band
              <ArrowRight className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onNavigate('join');
              }}
              className="px-3 py-1.5 min-h-[34px] rounded-lg bg-white border border-stone-300 text-stone-800 text-xs font-medium whitespace-nowrap shrink-0 hover:bg-stone-100 transition-colors"
            >
              Join the Band
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 min-h-[34px] inline-flex items-center rounded-lg bg-[#16A34A] text-white text-xs font-medium whitespace-nowrap shrink-0 hover:bg-[#15803D] transition-colors"
            >
              Contact Owner
            </a>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F6]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-[#141413] text-white rounded-br-md'
                      : 'bg-white border border-stone-200 text-stone-800 rounded-bl-md'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2.5 rounded-2xl rounded-bl-md bg-white border border-stone-200 text-xs text-stone-500">
                  Checking band details...
                </div>
              </div>
            )}
            {messages.length === 1 && (
              <div className="pt-2 space-y-1.5">
                <p className="text-xs text-stone-500">Quick questions</p>
                <div className="flex flex-wrap gap-1.5">
                  {quickQuestions.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendMessage(q)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-stone-200 text-xs text-stone-700 hover:border-amber-500 hover:text-[#141413] transition-colors text-left"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage();
            }}
            className="flex items-center gap-2 p-3 bg-white border-t border-stone-200"
          >
            <input
              type="text"
              inputMode="text"
              enterKeyHint="send"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about services, prices, or booking..."
              maxLength={600}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-stone-50 border border-stone-200 text-sm text-[#141413] placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              aria-label="Send message"
              className="w-11 h-11 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0 hover:bg-amber-700 disabled:opacity-40 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
