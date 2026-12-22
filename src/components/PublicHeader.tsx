import React, { useState } from 'react';
import { Menu, X, MessageCircle, ShieldCheck } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { buildWhatsAppUrl } from '../utils/bandHelpers';
import { SafeImage } from './SafeImage';
import type { PublicView } from '../types';

interface PublicHeaderProps {
  activeView: PublicView;
  onNavigate: (view: PublicView) => void;
}

export const PublicHeader: React.FC<PublicHeaderProps> = ({ activeView, onNavigate }) => {
  const { settings } = useBandData();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems: { label: string; view: PublicView }[] = [
    { label: 'About Us', view: 'about' },
    { label: 'Services', view: 'services' },
    { label: 'Gallery', view: 'gallery' },
    { label: 'FAQ', view: 'faq' },
    { label: 'Contact', view: 'contact' },
  ];

  const handleLink = (targetView: PublicView) => {
    setMenuOpen(false);
    onNavigate(targetView);
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    'Hello, I would like to make an enquiry about the band.',
  );

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark (single line) */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 rounded-lg"
        >
          <SafeImage
            src={settings.logoUrl}
            alt={settings.bandName}
            loading="eager"
            className="w-9 h-9 rounded-lg object-contain bg-white border border-stone-200 p-0.5 shrink-0"
          />
          <span
            className="text-lg font-bold tracking-tight text-[#141413] whitespace-nowrap"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {settings.bandName}
          </span>
        </button>

        {/* Zone 2: Desktop Navigation (dedicated pages) */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-stone-600" aria-label="Main navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleLink(item.view)}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  isActive
                    ? 'text-[#141413] font-semibold border-amber-500'
                    : 'border-transparent hover:text-[#141413] hover:border-amber-500/50'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action on desktop, menu button on mobile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleLink('book')}
            className={`hidden md:inline-flex items-center justify-center h-10 px-5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeView === 'book'
                ? 'bg-amber-600 text-white'
                : 'bg-[#141413] text-white hover:bg-stone-800'
            }`}
          >
            Book Us
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="md:hidden w-11 h-11 flex items-center justify-center rounded-xl border border-stone-200 text-[#141413] hover:bg-stone-100 transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-stone-200 px-4 py-4 space-y-2 shadow-xl animate-sheet-up">
          <div className="grid grid-cols-1 gap-1">
            <button
              type="button"
              onClick={() => handleLink('home')}
              className={`w-full text-left px-4 py-3 min-h-[44px] rounded-xl text-sm transition-colors ${
                activeView === 'home'
                  ? 'bg-amber-50 text-amber-900 font-semibold'
                  : 'font-medium text-stone-800 hover:bg-stone-100'
              }`}
            >
              Home
            </button>
            {navItems.map((item) => {
              const isActive = activeView === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleLink(item.view)}
                  className={`w-full text-left px-4 py-3 min-h-[44px] rounded-xl text-sm transition-colors ${
                    isActive
                      ? 'bg-amber-50 text-amber-900 font-semibold'
                      : 'font-medium text-stone-800 hover:bg-stone-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-stone-200 grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigate('book');
              }}
              className="w-full h-12 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 transition-colors"
            >
              Book Us
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigate('join');
              }}
              className="w-full h-12 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm font-semibold hover:bg-amber-100 transition-colors"
            >
              Join the Band
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-12 rounded-xl bg-[#16A34A] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-[#15803D] transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Chat with the Owner on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigate('admin');
              }}
              className="w-full h-11 rounded-xl text-stone-600 text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-stone-100 transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              Owner Admin Login
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
