import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useBandData } from '../context/BandDataContext';
import { SafeImage } from './SafeImage';
import type { PublicView } from '../types';

interface PublicFooterProps {
  onNavigate: (view: PublicView) => void;
}

export const PublicFooter: React.FC<PublicFooterProps> = ({ onNavigate }) => {
  const { settings } = useBandData();

  const links: { label: string; view: PublicView }[] = [
    { label: 'About Us', view: 'about' },
    { label: 'Services', view: 'services' },
    { label: 'Gallery', view: 'gallery' },
    { label: 'FAQ', view: 'faq' },
    { label: 'Contact', view: 'contact' },
    { label: 'Book Us', view: 'book' },
    { label: 'Join the Band', view: 'join' },
  ];

  return (
    <footer className="bg-[#121110] text-stone-300 border-t border-stone-800 pb-24 sm:pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 text-left"
          >
            <SafeImage
              src={settings.logoUrl}
              alt={settings.bandName}
              className="w-8 h-8 rounded-lg bg-white p-0.5 object-contain"
            />
            <span
              className="text-white font-bold text-base"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {settings.bandName}
            </span>
          </button>
          <p className="text-xs text-stone-400">
            © {new Date().getFullYear()} {settings.bandName}. All rights reserved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm">
          {links.map((link) => (
            <button
              key={link.view}
              type="button"
              onClick={() => onNavigate(link.view)}
              className="hover:text-white transition-colors"
            >
              {link.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin Dashboard
          </button>
        </div>
      </div>
    </footer>
  );
};
