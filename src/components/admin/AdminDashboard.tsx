import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import {
  ArrowLeft,
  Calendar,
  ClipboardList,
  Database,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { db, getFriendlyErrorMessage } from '../../firebase';
import { useBandData } from '../../context/BandDataContext';
import { formatDateShort, getTodayIso } from '../../utils/bandHelpers';
import { AdminBookingsTab } from './AdminBookingsTab';
import { AdminCalendarTab } from './AdminCalendarTab';
import { AdminApplicationsTab } from './AdminApplicationsTab';
import { AdminCatalogTab } from './AdminCatalogTab';
import { AdminContentTab, type ContentSection } from './AdminContentTab';
import { SafeImage } from '../SafeImage';
import type { BookingRecord, PublicView, WorkerApplication } from '../../types';

type AdminTab = 'home' | 'bookings' | 'calendar' | 'applications' | 'catalog' | 'content';

interface AdminDashboardProps {
  onNavigate: (view: PublicView) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const {
    settings,
    services,
    packages,
    authReady,
    user,
    isAdmin,
    adminChecking,
    hasFirestoreSettings,
    hasFirestoreServices,
    signInAdmin,
    signOutAdmin,
    initializeStarterDatabase,
  } = useBandData();

  const [activeTab, setActiveTab] = useState<AdminTab>('home');
  const [contentSection, setContentSection] = useState<ContentSection>('settings');
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [applications, setApplications] = useState<WorkerApplication[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState<string | null>(null);
  const [loginError, setLoginError] = useState<string | null>(null);

  const loadAdminRecords = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setDataLoading(true);
    setDataError(null);
    try {
      const [bkgSnap, appSnap] = await Promise.all([
        getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(200))),
        getDocs(
          query(collection(db, 'workerApplications'), orderBy('createdAt', 'desc'), limit(200)),
        ),
      ]);
      setBookings(
        bkgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) })),
      );
      setApplications(
        appSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkerApplication, 'id'>) })),
      );
    } catch (err) {
      setDataError(getFriendlyErrorMessage(err));
    } finally {
      setDataLoading(false);
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminRecords();
    }
  }, [authReady, isAdmin, loadAdminRecords]);

  const stats = useMemo(() => {
    const today = getTodayIso();
    return {
      totalBookings: bookings.length,
      pendingBookings: bookings.filter((b) => b.status === 'Pending').length,
      confirmedBookings: bookings.filter((b) => b.status === 'Confirmed').length,
      upcomingEvents: bookings.filter(
        (b) => (b.status === 'Confirmed' || b.status === 'Pending') && b.eventDate >= today,
      ).length,
      newApplications: applications.filter((a) => a.status === 'New').length,
      totalCatalog: services.length + packages.length,
    };
  }, [bookings, applications, services, packages]);

  const handleSignIn = async () => {
    setLoginError(null);
    try {
      await signInAdmin();
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    }
  };

  const handleInitialize = async () => {
    setSeeding(true);
    setSeedMessage(null);
    try {
      await initializeStarterDatabase();
      setSeedMessage(
        'Database initialized with Wedding, Funeral (per day), Floating, Church Programme, Custom Quote, FAQs, Gallery, and default settings.',
      );
    } catch (err) {
      setSeedMessage(getFriendlyErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  // Loading auth state
  if (!authReady || adminChecking) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center p-6">
        <div className="text-sm text-stone-600">Checking administrator access...</div>
      </div>
    );
  }

  // Not signed in or not authorized
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#121110] text-white flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#1C1B19] border border-stone-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <SafeImage
              src={settings.logoUrl}
              alt={settings.bandName}
              className="w-12 h-12 rounded-xl bg-white p-1 object-contain"
            />
            <div>
              <h1 className="text-xl font-bold">{settings.bandName}</h1>
              <p className="text-xs text-stone-400">Private Owner Admin Dashboard</p>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
              Authorized Owner Sign In
            </h2>
            <p className="text-sm text-stone-400 leading-relaxed">
              Customers and job applicants never need an account. Only the authorized band owner can sign in here to manage bookings, prices, and website content.
            </p>
          </div>

          {user && !isAdmin && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200 space-y-2">
              <p>
                Signed in as <strong>{user.email}</strong>, which is not authorized as an administrator.
              </p>
              <button
                type="button"
                onClick={() => void signOutAdmin()}
                className="underline font-semibold text-white"
              >
                Sign out and switch account
              </button>
            </div>
          )}

          {loginError && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-800 text-xs text-rose-200">
              {loginError}
            </div>
          )}

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => void handleSignIn()}
              className="w-full h-12 rounded-xl bg-amber-500 text-[#141413] text-sm font-semibold hover:bg-amber-400 transition-colors"
            >
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="w-full h-11 rounded-xl border border-stone-700 text-stone-300 text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-white/5"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Public Website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: <LayoutDashboard className="w-5 h-5" /> },
    {
      id: 'bookings',
      label: 'Bookings',
      icon: <ClipboardList className="w-5 h-5" />,
      badge: stats.pendingBookings,
    },
    { id: 'calendar', label: 'Calendar', icon: <Calendar className="w-5 h-5" /> },
    {
      id: 'applications',
      label: 'Applicants',
      icon: <Users className="w-5 h-5" />,
      badge: stats.newApplications,
    },
    { id: 'catalog', label: 'Packages', icon: <Package className="w-5 h-5" /> },
    { id: 'content', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const upcomingPreview = bookings
    .filter((b) => (b.status === 'Pending' || b.status === 'Confirmed') && b.eventDate >= getTodayIso())
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    .slice(0, 5);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#121110] text-stone-200 border-r border-stone-800 shrink-0 sticky top-0 h-screen">
        <div className="p-5 border-b border-stone-800 flex items-center gap-3">
          <SafeImage
            src={settings.logoUrl}
            alt={settings.bandName}
            className="w-10 h-10 rounded-xl bg-white p-1 object-contain"
          />
          <div className="min-w-0">
            <div className="font-bold text-white text-sm truncate">{settings.bandName}</div>
            <div className="text-xs text-stone-400">Owner Admin</div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-amber-500 text-[#141413] font-semibold'
                    : 'text-stone-300 hover:bg-white/10'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge && item.badge > 0 ? (
                  <span
                    className={`text-xs font-bold tabular-nums px-2 py-0.5 rounded-md ${
                      active ? 'bg-[#141413] text-white' : 'bg-amber-500/20 text-amber-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-stone-800 space-y-1">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm text-stone-300 hover:bg-white/10"
          >
            <ArrowLeft className="w-4 h-4" />
            View Public Site
          </button>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 min-h-[44px] rounded-xl text-sm text-rose-300 hover:bg-rose-950/40"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200 px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-700 min-h-[40px]"
          >
            <ArrowLeft className="w-4 h-4" />
            Site
          </button>
          <div className="font-bold text-sm truncate px-2">{settings.bandName} Admin</div>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            aria-label="Sign out"
            className="w-10 h-10 rounded-xl flex items-center justify-center text-stone-600 hover:bg-stone-100"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 lg:pb-10 space-y-6">
          {/* One-click starter initialization banner */}
          {(!hasFirestoreSettings || !hasFirestoreServices) && (
            <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Database className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-sm text-amber-950">
                    Initialize Live Database Records
                  </div>
                  <p className="text-xs text-amber-900 leading-relaxed">
                    Save the 4 starter services (Wedding GH₵2,000, Funeral GH₵2,000/day, Floating GH₵3,000, Church Programme GH₵2,000), Custom Quote, FAQs, Gallery, and Band Settings into Firestore so you can edit them anytime.
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={() => void handleInitialize()}
                className="h-11 px-5 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {seeding ? 'Initializing...' : 'Initialize Database'}
              </button>
            </div>
          )}

          {seedMessage && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-emerald-900">
              {seedMessage}
            </div>
          )}

          {dataError && (
            <div className="bg-rose-50 border border-rose-200 rounded-xl px-4 py-3 text-xs sm:text-sm text-rose-900">
              {dataError}
            </div>
          )}

          {/* HOME OVERVIEW */}
          {activeTab === 'home' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard Home</h1>
                  <p className="text-sm text-stone-600">
                    Welcome back. Manage {settings.bandName} from your phone or computer.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadAdminRecords()}
                  disabled={dataLoading}
                  className="h-10 px-3.5 rounded-xl bg-white border border-stone-200 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-stone-100 shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {[
                  { label: 'Total Bookings', value: stats.totalBookings, tab: 'bookings' as AdminTab },
                  { label: 'Pending Bookings', value: stats.pendingBookings, tab: 'bookings' as AdminTab },
                  { label: 'Confirmed Bookings', value: stats.confirmedBookings, tab: 'bookings' as AdminTab },
                  { label: 'Upcoming Events', value: stats.upcomingEvents, tab: 'calendar' as AdminTab },
                  { label: 'New Applications', value: stats.newApplications, tab: 'applications' as AdminTab },
                  { label: 'Services & Packages', value: stats.totalCatalog, tab: 'catalog' as AdminTab },
                ].map((kpi) => (
                  <button
                    key={kpi.label}
                    type="button"
                    onClick={() => setActiveTab(kpi.tab)}
                    className="text-left bg-white border border-stone-200 rounded-2xl p-4 sm:p-5 hover:border-amber-500 transition-colors"
                  >
                    <div className="text-xs text-stone-500 font-medium">{kpi.label}</div>
                    <div
                      className="text-2xl sm:text-3xl font-bold text-[#141413] tabular-nums mt-1.5"
                      style={{ fontFamily: 'var(--font-mono)' }}
                    >
                      {kpi.value}
                    </div>
                  </button>
                ))}
              </div>

              {/* Manage Owners & Admins quick shortcut */}
              <div className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <h2 className="font-bold text-base">Owners & Admin Access</h2>
                    <p className="text-xs sm:text-sm text-stone-600">
                      Add or remove other Google accounts allowed to manage bookings, prices, and website content.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setContentSection('team');
                    setActiveTab('content');
                  }}
                  className="h-11 px-5 rounded-xl bg-[#141413] text-white text-sm font-semibold hover:bg-stone-800 whitespace-nowrap shrink-0"
                >
                  Manage Access
                </button>
              </div>

              {/* Upcoming Preview */}
              <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-lg">Upcoming Events & Requests</h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('bookings')}
                    className="text-xs font-semibold text-amber-700 hover:text-amber-800"
                  >
                    View all
                  </button>
                </div>
                {upcomingPreview.length === 0 ? (
                  <p className="text-sm text-stone-500 py-4">
                    No upcoming bookings yet. New guest booking requests will appear here automatically.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {upcomingPreview.map((b) => (
                      <div key={b.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-[#141413] truncate">
                            {b.fullName} — {b.serviceNameSnapshot}
                          </div>
                          <div className="text-xs text-stone-500 truncate">
                            {formatDateShort(b.eventDate)} · {b.eventLocation}
                          </div>
                        </div>
                        <span
                          className={`text-xs font-semibold shrink-0 ${
                            b.status === 'Confirmed' ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <AdminBookingsTab bookings={bookings} settings={settings} onRefresh={loadAdminRecords} />
          )}

          {activeTab === 'calendar' && (
            <AdminCalendarTab bookings={bookings} settings={settings} />
          )}

          {activeTab === 'applications' && (
            <AdminApplicationsTab
              applications={applications}
              settings={settings}
              onRefresh={loadAdminRecords}
            />
          )}

          {activeTab === 'catalog' && <AdminCatalogTab />}

          {activeTab === 'content' && <AdminContentTab initialSection={contentSection} />}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 grid grid-cols-6 pb-safe"
        aria-label="Admin navigation"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-2 min-h-[56px] text-[10px] font-semibold transition-colors ${
                active ? 'text-amber-700' : 'text-stone-500'
              }`}
            >
              {item.icon}
              <span className="mt-1 truncate max-w-full px-0.5">{item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute top-1.5 right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-600 text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
