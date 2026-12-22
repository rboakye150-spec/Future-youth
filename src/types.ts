import type { Timestamp } from 'firebase/firestore';

export type PricingMethod = 'fixed' | 'per_day' | 'per_hour' | 'custom';

export type BookingStatus = 'Pending' | 'Confirmed' | 'Declined' | 'Cancelled' | 'Completed';

export type ApplicationStatus = 'New' | 'Under Review' | 'Contacted' | 'Accepted' | 'Rejected';

export type PublicView =
  | 'home'
  | 'about'
  | 'services'
  | 'gallery'
  | 'faq'
  | 'contact'
  | 'book'
  | 'join'
  | 'admin';

export interface WebsiteSettings {
  bandName: string;
  tagline: string;
  heroSubtitle: string;
  ownerName: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  location: string;
  currency: string;
  aboutStory: string;
  mission: string;
  vision: string;
  experienceSummary: string;
  musicStyle: string;
  eventTypes: string;
  bookingInstructions: string;
  heroImageUrl: string;
  logoUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  allowCustomQuote: boolean;
  doubleBookingWarning: boolean;
  blockConfirmedDates: boolean;
  placeholderNote: string;
  updatedAt?: Timestamp;
}

export interface ServiceItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  defaultPrice: number;
  pricingMethod: PricingMethod;
  includedItems: string[];
  notes: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PackageItem {
  id: string;
  name: string;
  serviceId: string;
  description: string;
  price: number;
  pricingMethod: PricingMethod;
  includedItems: string[];
  notes: string;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BookingRecord {
  id: string;
  referenceNumber: string;
  fullName: string;
  phoneNumber: string;
  eventDate: string;
  eventLocation: string;
  serviceId: string;
  serviceNameSnapshot: string;
  packageId: string;
  packageNameSnapshot: string;
  priceSnapshot: number;
  pricingMethodSnapshot: PricingMethod;
  numberOfDays: number;
  estimatedTotal: number;
  additionalMessage: string;
  status: BookingStatus;
  adminNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface WorkerApplication {
  id: string;
  referenceNumber: string;
  fullName: string;
  phoneNumber: string;
  location: string;
  instrumentRole: string;
  yearsExperience: number;
  previousBandExperience: string;
  availability: string;
  introduction: string;
  photoUrl: string;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  mediaType: 'image' | 'video';
  url: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ChatbotKnowledgeItem {
  id: string;
  title: string;
  category: string;
  content: string;
  isActive: boolean;
  updatedAt?: Timestamp;
}

export interface AdminUser {
  uid: string;
  email: string;
  name: string;
  role: 'owner' | 'admin';
  createdAt?: Timestamp;
}

export interface AdminEmailRecord {
  id: string;
  email: string;
  name: string;
  role: 'owner' | 'admin';
  createdAt?: Timestamp;
}
