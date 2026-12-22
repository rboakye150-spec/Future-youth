import React, { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BandDataProvider } from './context/BandDataContext';
import { PublicHeader } from './components/PublicHeader';
import { PublicHome } from './components/PublicHome';
import { PublicFooter } from './components/PublicFooter';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  GalleryPage,
  ServicesPage,
} from './components/PublicPages';
import { BookingPage } from './components/BookingPage';
import { JoinBandPage } from './components/JoinBandPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BandAssistant } from './components/BandAssistant';
import type { PublicView } from './types';

const VALID_VIEWS: PublicView[] = [
  'home',
  'about',
  'services',
  'gallery',
  'faq',
  'contact',
  'book',
  'join',
  'admin',
];

function getViewFromHash(): PublicView {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (VALID_VIEWS.includes(raw as PublicView)) {
    return raw as PublicView;
  }
  return 'home';
}

function AppShell() {
  const [view, setView] = useState<PublicView>(() => getViewFromHash());
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [bookingPackageId, setBookingPackageId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const onHashChange = () => {
      setView(getViewFromHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback((nextView: PublicView) => {
    if (nextView === 'book') {
      setBookingServiceId(undefined);
      setBookingPackageId(undefined);
    }
    setView(nextView);
    const targetHash = nextView === 'home' ? '#home' : `#${nextView}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectServiceForBooking = useCallback((serviceId: string, packageId?: string) => {
    setBookingServiceId(serviceId);
    setBookingPackageId(packageId);
    setView('book');
    if (window.location.hash !== '#book') {
      window.location.hash = '#book';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (view === 'admin') {
    return <AdminDashboard onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex flex-col">
      <PublicHeader activeView={view} onNavigate={handleNavigate} />

      <main className="flex-1">
        {view === 'home' && (
          <PublicHome
            onNavigate={handleNavigate}
            onSelectServiceForBooking={handleSelectServiceForBooking}
          />
        )}
        {view === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {view === 'services' && (
          <ServicesPage
            onNavigate={handleNavigate}
            onSelectServiceForBooking={handleSelectServiceForBooking}
          />
        )}
        {view === 'gallery' && <GalleryPage onNavigate={handleNavigate} />}
        {view === 'faq' && <FaqPage onNavigate={handleNavigate} />}
        {view === 'contact' && <ContactPage onNavigate={handleNavigate} />}
        {view === 'book' && (
          <BookingPage
            initialServiceId={bookingServiceId}
            initialPackageId={bookingPackageId}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'join' && <JoinBandPage onNavigate={handleNavigate} />}
      </main>

      <PublicFooter onNavigate={handleNavigate} />
      <BandAssistant onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BandDataProvider>
        <AppShell />
      </BandDataProvider>
    </ErrorBoundary>
  );
}
