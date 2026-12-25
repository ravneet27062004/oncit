export type UserRole = 'customer' | 'client' | 'oem' | 'provider' | 'admin';

export type BookingStatus =
  | 'Pending'
  | 'Assigned'
  | 'Accepted'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type ServiceId =
  | 'electrician'
  | 'plumber'
  | 'carpenter'
  | 'ro-services'
  | 'kitchen-appliances'
  | 'ac-services'
  | 'cctv'
  | 'digital-lock'
  | 'pick-drop'
  | string;

export interface ServiceCategory {
  id: ServiceId;
  name: string;
  tagline: string;
  description: string;
  icon: string;
  image: string;
  subServices: string[];
  needsApplianceDetails: boolean;
  needsBrand: boolean;
  extraFieldLabel?: string;
  extraFieldPlaceholder?: string;
  popular?: boolean;
  turnaround: string;
  active: boolean;
}

export interface PinCodeArea {
  pin: string;
  city: string;
  area: string;
  state: string;
  active: boolean;
}

export interface Technician {
  id: string;
  name: string;
  email: string;
  phone: string; // NEVER displayed publicly in PIN search!
  skills: string[];
  pinCodes: string[];
  rating: number;
  completedJobs: number;
  experienceYears: number;
  availability: 'Available Now' | 'Busy - Next Slot Today' | 'Off Duty';
  kycStatus: 'Verified' | 'Pending' | 'Rejected';
  kycDocs: { name: string; uploadedAt: string; status: 'Verified' | 'Pending' }[];
  bio: string;
  earningsTotal: number;
  active: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  pinCode: string;
  isDefault: boolean;
}

export interface UserAccount {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password: string;
  address?: string;
  pinCode?: string;
  // Corporate Client fields
  companyName?: string;
  gstNumber?: string;
  sites?: { id: string; name: string; address: string; pinCode: string; contactPerson: string }[];
  // OEM fields
  brandName?: string;
  productCategories?: string[];
  // Service Provider link
  technicianId?: string;
  savedAddresses?: SavedAddress[];
  createdAt: string;
}

export interface Booking {
  id: string; // e.g., ONIT-2026-1001
  source: 'customer' | 'client' | 'oem';
  userId: string;
  customerName: string;
  mobile: string;
  pinCode: string;
  address: string;
  serviceId: ServiceId;
  serviceName: string;
  subService: string;
  productDetails?: string;
  brandName?: string;
  problemDescription: string;
  preferredDate: string;
  preferredTime: string;
  imagePreview?: string;
  beforeImage?: string;
  afterImage?: string;
  status: BookingStatus;
  technicianId?: string;
  technicianName?: string;
  completionOtp: string;
  createdAt: string;
  updatedAt: string;
  // B2B / OEM metadata
  companyName?: string;
  siteName?: string;
  warrantyType?: 'Warranty' | 'Non-Warranty';
  partsUsed?: string;
  tatHours?: number;
  invoiceAmount?: number; // Final billed amount only after quote approval (never 99!)
  quoteStatus?: 'Pending Quote' | 'Quote Shared' | 'Approved' | 'Paid';
  cancelledReason?: string;
  reviewSubmitted?: boolean;
}

export interface CustomerReview {
  id: string;
  bookingId?: string;
  userId?: string;
  customerName: string;
  rating: number;
  feedback: string;
  date: string;
  serviceName: string;
  status: 'Approved' | 'Pending' | 'Rejected';
}

export interface VlogItem {
  id: string;
  title: string;
  description: string;
  category: 'Service Tips' | 'ONIT Activities' | 'Technician Stories' | 'Customer Awareness' | 'Promotional';
  thumbnail: string;
  youtubeUrl?: string;
  duration: string;
  publishedAt: string;
  views: number;
}

export interface Complaint {
  id: string;
  userId: string;
  userName: string;
  role: UserRole;
  bookingId?: string;
  subject: string;
  message: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
  resolutionNote?: string;
}

export interface ChatbotFAQ {
  id: string;
  question: string;
  keywords: string[];
  answer: string;
}

export interface NotificationItem {
  id: string;
  userId?: string;
  role?: UserRole;
  channel: 'In-App' | 'SMS' | 'Email' | 'WhatsApp';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface LeadInquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  type: 'Customer Inquiry' | 'Corporate / B2B' | 'OEM Partnership' | 'Technician Onboarding' | 'Chatbot Escalation';
  message: string;
  status: 'New' | 'Contacted' | 'Closed';
  createdAt: string;
}

export interface SiteCMS {
  announcementBanner: string;
  showAnnouncement: boolean;
  heroHeading: string;
  heroSubheading: string;
  aboutHeading: string;
  aboutBody: string;
  officeAddress: string;
  phonePrimary: string;
  phoneSecondary: string;
  email: string;
  qrRedirectBase: string;
}
