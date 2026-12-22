import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  DEFAULT_SETTINGS,
  INITIAL_CHATBOT_KNOWLEDGE,
  INITIAL_FAQS,
  INITIAL_GALLERY,
  INITIAL_PACKAGES,
  INITIAL_SERVICES,
} from '../data/defaults';
import type {
  ChatbotKnowledgeItem,
  FaqItem,
  GalleryItem,
  PackageItem,
  ServiceItem,
  WebsiteSettings,
} from '../types';

export const BOOTSTRAPPED_OWNER_EMAIL = 'rboakye150@gmail.com';

interface BandDataContextValue {
  settings: WebsiteSettings;
  services: ServiceItem[];
  packages: PackageItem[];
  gallery: GalleryItem[];
  faqs: FaqItem[];
  chatbotKnowledge: ChatbotKnowledgeItem[];
  publicLoading: boolean;
  publicError: string | null;
  hasFirestoreSettings: boolean;
  hasFirestoreServices: boolean;
  refreshPublicData: () => Promise<void>;

  // Auth / Admin state
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminChecking: boolean;
  signInAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  initializeStarterDatabase: () => Promise<void>;
}

const BandDataContext = createContext<BandDataContextValue | null>(null);

export const BandDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<WebsiteSettings>(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [packages, setPackages] = useState<PackageItem[]>(INITIAL_PACKAGES);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);
  const [chatbotKnowledge, setChatbotKnowledge] = useState<ChatbotKnowledgeItem[]>(
    INITIAL_CHATBOT_KNOWLEDGE,
  );
  const [publicLoading, setPublicLoading] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);
  const [hasFirestoreSettings, setHasFirestoreSettings] = useState(false);
  const [hasFirestoreServices, setHasFirestoreServices] = useState(false);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminChecking, setAdminChecking] = useState(false);

  const refreshPublicData = useCallback(async () => {
    setPublicLoading(true);
    setPublicError(null);
    try {
      const [settingsSnap, servicesSnap, packagesSnap, gallerySnap, faqsSnap, kbSnap] =
        await Promise.all([
          getDoc(doc(db, 'websiteSettings', 'main')),
          getDocs(query(collection(db, 'services'), orderBy('sortOrder', 'asc'), limit(50))),
          getDocs(query(collection(db, 'packages'), orderBy('sortOrder', 'asc'), limit(60))),
          getDocs(query(collection(db, 'gallery'), orderBy('sortOrder', 'asc'), limit(60))),
          getDocs(query(collection(db, 'faqs'), orderBy('sortOrder', 'asc'), limit(60))),
          getDocs(query(collection(db, 'chatbotKnowledge'), limit(40))),
        ]);

      if (settingsSnap.exists()) {
        setSettings({ ...DEFAULT_SETTINGS, ...(settingsSnap.data() as Partial<WebsiteSettings>) });
        setHasFirestoreSettings(true);
      } else {
        setSettings(DEFAULT_SETTINGS);
        setHasFirestoreSettings(false);
      }

      if (!servicesSnap.empty) {
        const list = servicesSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ServiceItem, 'id'>),
        }));
        setServices(list);
        setHasFirestoreServices(true);
      } else {
        setServices(INITIAL_SERVICES);
        setHasFirestoreServices(false);
      }

      if (!packagesSnap.empty) {
        setPackages(
          packagesSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PackageItem, 'id'>),
          })),
        );
      } else {
        setPackages(INITIAL_PACKAGES);
      }

      if (!gallerySnap.empty) {
        setGallery(
          gallerySnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<GalleryItem, 'id'>),
          })),
        );
      } else {
        setGallery(INITIAL_GALLERY);
      }

      if (!faqsSnap.empty) {
        setFaqs(
          faqsSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<FaqItem, 'id'>),
          })),
        );
      } else {
        setFaqs(INITIAL_FAQS);
      }

      if (!kbSnap.empty) {
        setChatbotKnowledge(
          kbSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<ChatbotKnowledgeItem, 'id'>),
          })),
        );
      } else {
        setChatbotKnowledge(INITIAL_CHATBOT_KNOWLEDGE);
      }
    } catch (error) {
      console.error('Could not load public Firestore data:', error);
      setPublicError('Showing default band info while reconnecting to the live database.');
    } finally {
      setPublicLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAdminChecking(false);
        setAuthReady(true);
        return;
      }

      setAdminChecking(true);
      const emailLower = (nextUser.email || '').trim().toLowerCase();
      if (!nextUser.emailVerified) {
        setIsAdmin(false);
        setAdminChecking(false);
        setAuthReady(true);
        return;
      }

      if (emailLower === BOOTSTRAPPED_OWNER_EMAIL) {
        setIsAdmin(true);
        setAdminChecking(false);
        setAuthReady(true);
        return;
      }

      let authorized = false;
      try {
        const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
        if (adminDoc.exists()) authorized = true;
      } catch {
        // Ignore if not listed in admins/{uid}
      }

      if (!authorized && emailLower) {
        try {
          const emailDoc = await getDoc(doc(db, 'adminEmails', emailLower));
          if (emailDoc.exists()) authorized = true;
        } catch {
          // Ignore if not listed in adminEmails/{emailLower}
        }
      }

      setIsAdmin(authorized);
      setAdminChecking(false);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInAdmin = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const initializeStarterDatabase = useCallback(async () => {
    if (!auth.currentUser || !isAdmin) {
      throw new Error('Only an authorized administrator can initialize starter data.');
    }

    const batch = writeBatch(db);
    const now = serverTimestamp();

    // Settings
    batch.set(doc(db, 'websiteSettings', 'main'), {
      ...DEFAULT_SETTINGS,
      updatedAt: now,
    });

    // Services (4 initial + custom quote)
    for (const svc of INITIAL_SERVICES) {
      const { id, ...rest } = svc;
      batch.set(doc(db, 'services', id), {
        ...rest,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Packages
    for (const pkg of INITIAL_PACKAGES) {
      const { id, ...rest } = pkg;
      batch.set(doc(db, 'packages', id), {
        ...rest,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Gallery
    for (const item of INITIAL_GALLERY) {
      const { id, ...rest } = item;
      batch.set(doc(db, 'gallery', id), {
        ...rest,
        createdAt: now,
        updatedAt: now,
      });
    }

    // FAQs
    for (const faq of INITIAL_FAQS) {
      const { id, ...rest } = faq;
      batch.set(doc(db, 'faqs', id), {
        ...rest,
        createdAt: now,
        updatedAt: now,
      });
    }

    // Chatbot Knowledge
    for (const kb of INITIAL_CHATBOT_KNOWLEDGE) {
      const { id, ...rest } = kb;
      batch.set(doc(db, 'chatbotKnowledge', id), {
        ...rest,
        updatedAt: now,
      });
    }

    try {
      await batch.commit();
      await refreshPublicData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'batch-initialize');
    }
  }, [isAdmin, refreshPublicData]);

  return (
    <BandDataContext.Provider
      value={{
        settings,
        services,
        packages,
        gallery,
        faqs,
        chatbotKnowledge,
        publicLoading,
        publicError,
        hasFirestoreSettings,
        hasFirestoreServices,
        refreshPublicData,
        authReady,
        user,
        isAdmin,
        adminChecking,
        signInAdmin,
        signOutAdmin,
        initializeStarterDatabase,
      }}
    >
      {children}
    </BandDataContext.Provider>
  );
};

export function useBandData(): BandDataContextValue {
  const ctx = useContext(BandDataContext);
  if (!ctx) {
    throw new Error('useBandData must be used inside BandDataProvider');
  }
  return ctx;
}
