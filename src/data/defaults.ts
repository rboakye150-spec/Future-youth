import type {
  ChatbotKnowledgeItem,
  FaqItem,
  GalleryItem,
  PackageItem,
  ServiceItem,
  WebsiteSettings,
} from '../types';

export const BRAND_LOGO_PATH = '/assets/aistudio/IMG-20261221-WA0182_51c92a5b.jpg';
export const HERO_IMAGE_PATH = '/src/assets/images/hero_band_stage_1797890526228.jpg';
export const WEDDING_IMAGE_PATH = '/src/assets/images/wedding_band_performance_1797890526858.jpg';
export const FUNERAL_IMAGE_PATH = '/src/assets/images/funeral_tribute_band_1797890526259.jpg';
export const FLOATING_IMAGE_PATH = '/src/assets/images/floating_event_band_1797890528100.jpg';
export const CHURCH_IMAGE_PATH = '/src/assets/images/church_programme_band_1797890528410.jpg';

export const DEFAULT_SETTINGS: WebsiteSettings = {
  bandName: 'Future Youth Band',
  tagline: 'Live music crafted for celebrations, worship, and tribute.',
  heroSubtitle:
    'Book a disciplined live youth ensemble for weddings, funerals, floating events, and church programmes. Fast guest booking with no account required.',
  ownerName: 'Band Director (Update in Admin Settings)',
  phone: '',
  whatsappNumber: '',
  email: '',
  location: 'Ghana (Update exact city in Admin Settings)',
  currency: 'GH₵',
  aboutStory:
    'Placeholder: Replace this story in the Admin Dashboard with the history of Future Youth Band, when the group started, and the community events you serve.',
  mission:
    'Placeholder: Deliver disciplined, uplifting live music that honours every celebration, worship gathering, and family tribute with professionalism.',
  vision:
    'Placeholder: Become a trusted youth live band known for musical excellence, punctuality, and mentoring emerging musicians.',
  experienceSummary:
    'Placeholder: Update your years of experience, typical ensemble size, and signature live instruments inside Admin → Website Content.',
  musicStyle: 'Live brass, gospel, highlife, praise & worship, contemporary & tribute arrangements',
  eventTypes: 'Weddings, Funerals, Floating Events, Church Programmes & Custom Occasions',
  bookingInstructions:
    'Select a service or package, enter your event date, location, and contact details, then submit your request. No account or login is required. Every submission starts as Pending until the band owner contacts you to confirm availability.',
  heroImageUrl: HERO_IMAGE_PATH,
  logoUrl: BRAND_LOGO_PATH,
  facebookUrl: '',
  instagramUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  allowCustomQuote: true,
  doubleBookingWarning: true,
  blockConfirmedDates: false,
  placeholderNote:
    'Starter placeholder text is active. The band owner can replace all descriptions, phone numbers, and WhatsApp details from the Admin Dashboard.',
};

export const INITIAL_SERVICES: Omit<ServiceItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'wedding',
    name: 'Wedding',
    slug: 'wedding',
    description:
      'Live musical performance for engagement ceremonies, church weddings, and reception celebrations.',
    defaultPrice: 2000,
    pricingMethod: 'fixed',
    includedItems: [
      'Live brass & rhythm ensemble',
      'Processional & reception sets',
      'Standard sound coordination',
      'Pre-event song list review',
    ],
    notes: 'Starter price editable in Admin Dashboard.',
    imageUrl: WEDDING_IMAGE_PATH,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'funeral',
    name: 'Funeral',
    slug: 'funeral',
    description:
      'Dignified live tribute and celebration-of-life music billed clearly per day required.',
    defaultPrice: 2000,
    pricingMethod: 'per_day',
    includedItems: [
      'Solemn hymns & tribute arrangements',
      'Full-day attendance per booked day',
      'Coordinated formal band attire',
      'Respectful volume & stage setup',
    ],
    notes: 'Calculated automatically as Number of Days × current daily rate.',
    imageUrl: FUNERAL_IMAGE_PATH,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'floating',
    name: 'Floating',
    slug: 'floating',
    description:
      'High-energy live band booking for floating events and outdoor mobile celebrations.',
    defaultPrice: 3000,
    pricingMethod: 'fixed',
    includedItems: [
      'Full mobile live band lineup',
      'Continuous outdoor performance sets',
      'Energetic crowd engagement',
      'Coordinated band uniforms',
    ],
    notes: 'Starter price editable in Admin Dashboard.',
    imageUrl: FLOATING_IMAGE_PATH,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'church-programme',
    name: 'Church Programme',
    slug: 'church-programme',
    description:
      'Uplifting live praise, worship, and special programme music for church services and conferences.',
    defaultPrice: 2000,
    pricingMethod: 'fixed',
    includedItems: [
      'Praise & worship backing ensemble',
      'Special ministration accompaniment',
      'Soundcheck prior to programme start',
      'Flexible set timing',
    ],
    notes: 'Starter price editable in Admin Dashboard.',
    imageUrl: CHURCH_IMAGE_PATH,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'custom-quote',
    name: 'Custom Package / Request a Quote',
    slug: 'custom-quote',
    description:
      'Need a special arrangement, multi-event booking, or custom lineup? Describe your event and the owner will follow up with a tailored quote.',
    defaultPrice: 0,
    pricingMethod: 'custom',
    includedItems: [
      'Custom lineup & duration',
      'Direct consultation with band owner',
      'Tailored pricing quote via WhatsApp or phone',
    ],
    notes: 'Price to be confirmed by the band owner.',
    imageUrl: HERO_IMAGE_PATH,
    isActive: true,
    sortOrder: 5,
  },
];

export const INITIAL_PACKAGES: Omit<PackageItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'pkg-wedding-standard',
    name: 'Wedding Standard Package',
    serviceId: 'wedding',
    description: 'Complete live band coverage for your wedding ceremony or reception.',
    price: 2000,
    pricingMethod: 'fixed',
    includedItems: ['Live ensemble', 'Ceremony & reception music', 'Pre-event coordination'],
    notes: 'Editable anytime in Admin → Packages.',
    imageUrl: WEDDING_IMAGE_PATH,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'pkg-funeral-daily',
    name: 'Funeral Daily Rate Package',
    serviceId: 'funeral',
    description: 'Respectful live tribute music billed per day required.',
    price: 2000,
    pricingMethod: 'per_day',
    includedItems: ['Solemn brass & instrumental tribute', 'Full day coverage', 'Formal attire'],
    notes: 'Total = Number of Days × daily rate.',
    imageUrl: FUNERAL_IMAGE_PATH,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'pkg-floating-standard',
    name: 'Floating Event Package',
    serviceId: 'floating',
    description: 'Full energetic live band setup for floating events.',
    price: 3000,
    pricingMethod: 'fixed',
    includedItems: ['Full live lineup', 'Outdoor high-energy sets', 'Coordinated uniforms'],
    notes: 'Editable anytime in Admin → Packages.',
    imageUrl: FLOATING_IMAGE_PATH,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'pkg-church-standard',
    name: 'Church Programme Package',
    serviceId: 'church-programme',
    description: 'Dedicated live music accompaniment for church programmes and gatherings.',
    price: 2000,
    pricingMethod: 'fixed',
    includedItems: ['Praise & worship sets', 'Soundcheck coordination', 'Programme alignment'],
    notes: 'Editable anytime in Admin → Packages.',
    imageUrl: CHURCH_IMAGE_PATH,
    isActive: true,
    sortOrder: 4,
  },
];

export const INITIAL_GALLERY: Omit<GalleryItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'gal-stage',
    title: 'Live Concert Stage',
    caption: 'Future Youth Band live stage energy with brass, keys, guitar, and drums.',
    mediaType: 'image',
    url: HERO_IMAGE_PATH,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'gal-wedding',
    title: 'Evening Wedding Reception',
    caption: 'Smooth live saxophone and vocals for joyful wedding celebrations.',
    mediaType: 'image',
    url: WEDDING_IMAGE_PATH,
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'gal-funeral',
    title: 'Celebration of Life Tribute',
    caption: 'Dignified live brass tribute performed with warmth and respect.',
    mediaType: 'image',
    url: FUNERAL_IMAGE_PATH,
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'gal-floating',
    title: 'Floating Event Procession',
    caption: 'Lively outdoor brass and percussion bringing communities together.',
    mediaType: 'image',
    url: FLOATING_IMAGE_PATH,
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'gal-church',
    title: 'Church Programme Worship',
    caption: 'Contemporary live band accompaniment for worship services and conferences.',
    mediaType: 'image',
    url: CHURCH_IMAGE_PATH,
    isActive: true,
    sortOrder: 5,
  },
];

export const INITIAL_FAQS: Omit<FaqItem, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'faq-how-to-book',
    question: 'How do I book the band?',
    answer:
      'Click "Book Us", choose your service or package, enter your event date, location, and contact details, then submit your request. You will immediately receive a booking reference number, and the band owner will reach out to confirm availability.',
    isActive: true,
    sortOrder: 1,
  },
  {
    id: 'faq-no-account',
    question: 'Do I need an account to book?',
    answer:
      'No. Customers do not need an account, username, password, or email verification to submit a booking request. Musician applications also require no account.',
    isActive: true,
    sortOrder: 2,
  },
  {
    id: 'faq-wedding-price',
    question: 'How much is a wedding booking?',
    answer:
      'The initial starting price for a Wedding booking is GH₵2,000 (fixed price). Because pricing is managed dynamically by the band owner, please check the Services & Packages section for the latest rate.',
    isActive: true,
    sortOrder: 3,
  },
  {
    id: 'faq-funeral-price',
    question: 'How much is a funeral booking?',
    answer:
      'Funeral bookings are billed per day. The initial rate is GH₵2,000 per day, so 1 day is GH₵2,000, 2 days is GH₵4,000, and 3 days is GH₵6,000. The booking form calculates your estimate automatically using the current database rate.',
    isActive: true,
    sortOrder: 4,
  },
  {
    id: 'faq-custom-quote',
    question: 'Can I request a custom package?',
    answer:
      'Yes. Select "Custom Package / Request a Quote" in the booking form and describe your event requirements. The band owner will contact you by phone or WhatsApp to confirm pricing.',
    isActive: true,
    sortOrder: 5,
  },
  {
    id: 'faq-join-band',
    question: 'How can I join the band?',
    answer:
      'Click "Join the Band" and fill out the short recruitment form with your instrument or role, experience, and availability. You will receive an application reference number for follow-up.',
    isActive: true,
    sortOrder: 6,
  },
  {
    id: 'faq-contact-owner',
    question: 'How can I contact the owner?',
    answer:
      'Use the "Chat with the Owner on WhatsApp" button anywhere on the website or visit the Contact section for phone, email, and social links.',
    isActive: true,
    sortOrder: 7,
  },
];

export const INITIAL_CHATBOT_KNOWLEDGE: Omit<ChatbotKnowledgeItem, 'updatedAt'>[] = [
  {
    id: 'kb-booking-policy',
    title: 'Booking Confirmation Rule',
    category: 'Policy',
    content:
      'Every online booking submission starts with Pending status. It is a booking request, not an automatic confirmation. Only the band owner confirms availability and final event details.',
    isActive: true,
  },
  {
    id: 'kb-price-snapshot',
    title: 'Existing Booking Prices',
    category: 'Pricing',
    content:
      'Once a booking request is submitted, the service name, package name, and price shown at the time of submission are preserved as a snapshot on that booking record.',
    isActive: true,
  },
];
