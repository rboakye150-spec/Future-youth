import React, { useCallback, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { BandDataProvider } from './context/BandDataContext';
import { PublicHeader } from './components/PublicHeader';
import { PublicHome } from './components/PublicHome';
import { BookingPage } from './components/BookingPage';
import { JoinBandPage } from './components/JoinBandPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { BandAssistant } from './components/BandAssistant';
import type { PublicView } from './types';

function AppShell() {
  const [view, setView] = useState<PublicView>('home');
  const [bookingServiceId, setBookingServiceId] = useState<string | undefined>(undefined);
  const [bookingPackageId, setBookingPackageId] = useState<string | undefined>(undefined);

  const handleNavigate = useCallback((nextView: PublicView, sectionId?: string) => {
    setView(nextView);
    if (nextView === 'book' && !sectionId) {
      setBookingServiceId(undefined);
      setBookingPackageId(undefined);
    }

    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelectServiceForBooking = useCallback((serviceId: string, packageId?: string) => {
    setBookingServiceId(serviceId);
    setBookingPackageId(packageId);
    setView('book');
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
        {view === 'book' && (
          <BookingPage
            initialServiceId={bookingServiceId}
            initialPackageId={bookingPackageId}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'join' && <JoinBandPage onNavigate={handleNavigate} />}
      </main>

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
