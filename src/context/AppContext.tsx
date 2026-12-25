import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Booking,
  BookingStatus,
  ChatbotFAQ,
  Complaint,
  CustomerReview,
  LeadInquiry,
  NotificationItem,
  PinCodeArea,
  ServiceCategory,
  SiteCMS,
  Technician,
  UserAccount,
  UserRole,
  VlogItem,
} from '../types';
import {
  INITIAL_BOOKINGS,
  INITIAL_CMS,
  INITIAL_COMPLAINTS,
  INITIAL_FAQS,
  INITIAL_LEADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PINCODES,
  INITIAL_REVIEWS,
  INITIAL_SERVICES,
  INITIAL_TECHNICIANS,
  INITIAL_USERS,
  INITIAL_VLOGS,
} from '../data/seed';

const STORAGE_KEY = 'onit_services_state_v1';

interface PersistedState {
  cms: SiteCMS;
  services: ServiceCategory[];
  pinCodes: PinCodeArea[];
  technicians: Technician[];
  users: UserAccount[];
  bookings: Booking[];
  reviews: CustomerReview[];
  vlogs: VlogItem[];
  faqs: ChatbotFAQ[];
  complaints: Complaint[];
  notifications: NotificationItem[];
  leads: LeadInquiry[];
  currentUserId: string | null;
}

const DEFAULT_STATE: PersistedState = {
  cms: INITIAL_CMS,
  services: INITIAL_SERVICES,
  pinCodes: INITIAL_PINCODES,
  technicians: INITIAL_TECHNICIANS,
  users: INITIAL_USERS,
  bookings: INITIAL_BOOKINGS,
  reviews: INITIAL_REVIEWS,
  vlogs: INITIAL_VLOGS,
  faqs: INITIAL_FAQS,
  complaints: INITIAL_COMPLAINTS,
  notifications: INITIAL_NOTIFICATIONS,
  leads: INITIAL_LEADS,
  currentUserId: null,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export type AppView = 'home' | 'auth' | 'dashboard';

export interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextValue extends PersistedState {
  currentUser: UserAccount | null;
  view: AppView;
  setView: (view: AppView) => void;
  authPreferredRole: UserRole;
  setAuthPreferredRole: (role: UserRole) => void;
  authInitialMode: 'login' | 'signup';
  setAuthInitialMode: (mode: 'login' | 'signup') => void;
  openAuth: (role?: UserRole, mode?: 'login' | 'signup') => void;
  bookingModalServiceId: string | null;
  openBookingModal: (serviceId?: string, prefill?: { pinCode?: string; subService?: string; description?: string }) => void;
  closeBookingModal: () => void;
  bookingPrefill: { pinCode?: string; subService?: string; description?: string } | null;
  qrModalOpen: boolean;
  setQrModalOpen: (open: boolean) => void;
  chatbotOpen: boolean;
  setChatbotOpen: (open: boolean) => void;
  toasts: ToastMessage[];
  pushToast: (text: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;

  // Auth actions
  login: (emailOrPhone: string, password: string, role?: UserRole) => { ok: boolean; error?: string; user?: UserAccount };
  loginOtpDemo: (phone: string, role?: UserRole) => { ok: boolean; user?: UserAccount; error?: string };
  demoLogin: (role: UserRole) => void;
  register: (payload: Omit<UserAccount, 'id' | 'createdAt'> & { skills?: string[]; pinCodes?: string[] }) => { ok: boolean; error?: string; user?: UserAccount };
  logout: () => void;
  updateProfile: (updates: Partial<UserAccount>) => void;
  addSavedAddress: (label: string, address: string, pinCode: string) => void;
  removeSavedAddress: (addressId: string) => void;
  addClientSite: (name: string, address: string, pinCode: string, contactPerson: string) => void;

  // Bookings
  createBooking: (
    payload: Omit<Booking, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'completionOtp' | 'technicianId' | 'technicianName'>
  ) => Booking;
  updateBookingStatus: (bookingId: string, status: BookingStatus, extra?: Partial<Booking>) => void;
  assignTechnician: (bookingId: string, technicianId: string) => void;
  cancelBooking: (bookingId: string, reason: string) => void;
  rescheduleBooking: (bookingId: string, preferredDate: string, preferredTime: string) => void;
  completeBookingWithOtp: (bookingId: string, otp: string, afterImage?: string) => { ok: boolean; error?: string };

  // Reviews
  addReview: (review: Omit<CustomerReview, 'id' | 'date' | 'status'>) => void;
  moderateReview: (reviewId: string, status: 'Approved' | 'Rejected') => void;
  deleteReview: (reviewId: string) => void;

  // Services / PINs / Techs / Vlogs / FAQs / Complaints / Leads / CMS
  saveService: (service: ServiceCategory) => void;
  deleteService: (serviceId: string) => void;
  addPinCode: (pin: PinCodeArea) => void;
  deletePinCode: (pin: string) => void;
  updateTechnician: (techId: string, updates: Partial<Technician>) => void;
  addVlog: (vlog: Omit<VlogItem, 'id' | 'views'>) => void;
  deleteVlog: (id: string) => void;
  addFaq: (faq: Omit<ChatbotFAQ, 'id'>) => void;
  deleteFaq: (id: string) => void;
  addComplaint: (payload: Omit<Complaint, 'id' | 'createdAt' | 'status'>) => Complaint;
  updateComplaint: (id: string, updates: Partial<Complaint>) => void;
  addLead: (payload: Omit<LeadInquiry, 'id' | 'createdAt' | 'status'>) => void;
  updateLeadStatus: (id: string, status: LeadInquiry['status']) => void;
  markNotificationsRead: (userId?: string) => void;
  sendBroadcastNotification: (title: string, message: string, channel: NotificationItem['channel'], role?: UserRole) => void;
  updateCMS: (updates: Partial<SiteCMS>) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const nowTimestamp = () => {
  const d = new Date();
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' ' +
    d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [view, setView] = useState<AppView>('home');
  const [authPreferredRole, setAuthPreferredRole] = useState<UserRole>('customer');
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [bookingModalServiceId, setBookingModalServiceId] = useState<string | null>(null);
  const [bookingPrefill, setBookingPrefill] = useState<{ pinCode?: string; subService?: string; description?: string } | null>(null);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors (e.g., large base64 previews)
    }
  }, [state]);

  // Handle #book URL hash from QR code scans
  useEffect(() => {
    const checkHash = () => {
      if (window.location.hash === '#book') {
        setView('home');
        setBookingModalServiceId('electrician');
      } else if (window.location.hash === '#login') {
        setView('auth');
      } else if (window.location.hash === '#dashboard' && state.currentUserId) {
        setView('dashboard');
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, [state.currentUserId]);

  const pushToast = (text: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = 't-' + Date.now() + Math.random().toString(36).slice(2, 6);
    setToasts((prev) => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;

  const openAuth = (role: UserRole = 'customer', mode: 'login' | 'signup' = 'login') => {
    setAuthPreferredRole(role);
    setAuthInitialMode(mode);
    setView('auth');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBookingModal = (
    serviceId?: string,
    prefill?: { pinCode?: string; subService?: string; description?: string }
  ) => {
    setBookingPrefill(prefill ?? null);
    setBookingModalServiceId(serviceId ?? state.services[0]?.id ?? 'electrician');
  };

  const closeBookingModal = () => {
    setBookingModalServiceId(null);
    setBookingPrefill(null);
  };

  const addNotificationInternal = (
    list: NotificationItem[],
    title: string,
    message: string,
    channel: NotificationItem['channel'] = 'In-App',
    userId?: string,
    role?: UserRole
  ): NotificationItem[] => {
    const item: NotificationItem = {
      id: 'notif-' + Date.now() + Math.random().toString(36).slice(2, 5),
      title,
      message,
      channel,
      userId,
      role,
      createdAt: nowTimestamp(),
      read: false,
    };
    return [item, ...list].slice(0, 60);
  };

  const login = (emailOrPhone: string, password: string, role?: UserRole) => {
    const q = emailOrPhone.trim().toLowerCase();
    const user = state.users.find(
      (u) =>
        (u.email.toLowerCase() === q || u.phone === q) &&
        u.password === password &&
        (!role || u.role === role)
    );
    if (!user) {
      const anyMatch = state.users.find((u) => u.email.toLowerCase() === q || u.phone === q);
      if (anyMatch && role && anyMatch.role !== role) {
        return {
          ok: false,
          error: `This account is registered under "${anyMatch.role.toUpperCase()}". Please select the matching portal tab.`,
        };
      }
      return { ok: false, error: 'Invalid credentials. Try the one-click Demo Login button below.' };
    }
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast(`Welcome back, ${user.name}!`);
    return { ok: true, user };
  };

  const loginOtpDemo = (phone: string, role: UserRole = 'customer') => {
    const clean = phone.replace(/\D/g, '').slice(-10);
    if (clean.length !== 10) return { ok: false, error: 'Enter a valid 10-digit mobile number.' };
    let user = state.users.find((u) => u.phone === clean && u.role === role);
    if (!user) {
      user = {
        id: `${role}-${Date.now()}`,
        role,
        name: role === 'customer' ? `ONIT Customer (${clean.slice(-4)})` : `Partner (${clean.slice(-4)})`,
        email: `user${clean.slice(-4)}@onit.services`,
        phone: clean,
        password: 'otp-login',
        pinCode: '201014',
        savedAddresses: [],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setState((prev) => ({ ...prev, users: [user!, ...prev.users], currentUserId: user!.id }));
    } else {
      setState((prev) => ({ ...prev, currentUserId: user!.id }));
    }
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast(`OTP verified! Signed in as ${user.name}.`);
    return { ok: true, user };
  };

  const demoLogin = (role: UserRole) => {
    const user = state.users.find((u) => u.role === role);
    if (!user) return;
    setState((prev) => ({ ...prev, currentUserId: user.id }));
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast(`Signed into ${role.toUpperCase()} Demo Dashboard as ${user.name}.`);
  };

  const register: AppContextValue['register'] = (payload) => {
    const cleanEmail = payload.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === cleanEmail && u.role === payload.role)) {
      return { ok: false, error: 'An account with this email already exists for this portal.' };
    }
    const id = `${payload.role}-${Date.now()}`;
    let technicianId: string | undefined;
    let newTech: Technician | null = null;
    if (payload.role === 'provider') {
      technicianId = `tech-${Date.now()}`;
      newTech = {
        id: technicianId,
        name: payload.name,
        email: cleanEmail,
        phone: payload.phone,
        skills: payload.skills && payload.skills.length > 0 ? payload.skills : ['electrician'],
        pinCodes: payload.pinCodes && payload.pinCodes.length > 0 ? payload.pinCodes : [payload.pinCode || '201014'],
        rating: 4.8,
        completedJobs: 0,
        experienceYears: 3,
        availability: 'Available Now',
        kycStatus: 'Pending',
        kycDocs: [],
        bio: `Newly registered ONIT partner serving ${payload.pinCode || '201014'}.`,
        earningsTotal: 0,
        active: true,
      };
    }

    const { skills: _s, pinCodes: _p, ...userFields } = payload;
    const newUser: UserAccount = {
      ...userFields,
      email: cleanEmail,
      id,
      technicianId,
      savedAddresses: userFields.address
        ? [
            {
              id: 'addr-' + Date.now(),
              label: 'Primary',
              address: userFields.address,
              pinCode: userFields.pinCode || '201014',
              isDefault: true,
            },
          ]
        : [],
      sites:
        payload.role === 'client' && userFields.address
          ? [
              {
                id: 'site-' + Date.now(),
                name: `${payload.companyName || 'Main'} HQ`,
                address: userFields.address,
                pinCode: userFields.pinCode || '201014',
                contactPerson: payload.name,
              },
            ]
          : [],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
      technicians: newTech ? [newTech, ...prev.technicians] : prev.technicians,
      currentUserId: newUser.id,
      notifications: addNotificationInternal(
        prev.notifications,
        `New ${payload.role.toUpperCase()} Registration`,
        `${newUser.name} (${newUser.email}) joined ONIT Services.`,
        'In-App',
        undefined,
        'admin'
      ),
    }));
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    pushToast(`Account created! Welcome to ONIT, ${newUser.name}.`);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setView('home');
    pushToast('You have been signed out.', 'info');
  };

  const updateProfile = (updates: Partial<UserAccount>) => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...updates } : u)),
    }));
    pushToast('Profile updated successfully.');
  };

  const addSavedAddress = (label: string, address: string, pinCode: string) => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== prev.currentUserId) return u;
        const existing = u.savedAddresses ?? [];
        return {
          ...u,
          savedAddresses: [
            ...existing,
            { id: 'addr-' + Date.now(), label, address, pinCode, isDefault: existing.length === 0 },
          ],
        };
      }),
    }));
    pushToast('Address saved to your account.');
  };

  const removeSavedAddress = (addressId: string) => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === prev.currentUserId
          ? { ...u, savedAddresses: (u.savedAddresses ?? []).filter((a) => a.id !== addressId) }
          : u
      ),
    }));
  };

  const addClientSite = (name: string, address: string, pinCode: string, contactPerson: string) => {
    if (!state.currentUserId) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === prev.currentUserId
          ? {
              ...u,
              sites: [...(u.sites ?? []), { id: 'site-' + Date.now(), name, address, pinCode, contactPerson }],
            }
          : u
      ),
    }));
    pushToast(`Site "${name}" added.`);
  };

  const createBooking: AppContextValue['createBooking'] = (payload) => {
    const nextNum = 1001 + state.bookings.length + Math.floor(Math.random() * 4);
    const id = `ONIT-2026-${nextNum}`;
    const completionOtp = String(1000 + Math.floor(Math.random() * 9000));

    // Auto-assign matching technician based on skill + PIN code + availability
    const matchedTech =
      state.technicians.find(
        (t) => t.active && t.skills.includes(payload.serviceId) && t.pinCodes.includes(payload.pinCode)
      ) ??
      state.technicians.find((t) => t.active && t.skills.includes(payload.serviceId)) ??
      null;

    const newBooking: Booking = {
      ...payload,
      id,
      completionOtp,
      status: matchedTech ? 'Assigned' : 'Pending',
      technicianId: matchedTech?.id,
      technicianName: matchedTech?.name,
      quoteStatus: 'Pending Quote',
      createdAt: nowTimestamp(),
      updatedAt: nowTimestamp(),
    };

    setState((prev) => {
      let notifications = addNotificationInternal(
        prev.notifications,
        `Booking Confirmed — ${id}`,
        `${payload.serviceName} booked for ${payload.preferredDate}. ${
          matchedTech ? `Assigned to ${matchedTech.name}.` : 'Technician assignment in progress.'
        } Completion OTP: ${completionOtp}.`,
        'WhatsApp',
        payload.userId,
        payload.source
      );
      notifications = addNotificationInternal(
        notifications,
        `New Ticket ${id}`,
        `${payload.customerName} requested ${payload.serviceName} at PIN ${payload.pinCode}.`,
        'In-App',
        undefined,
        'admin'
      );
      if (matchedTech) {
        const provUser = prev.users.find((u) => u.technicianId === matchedTech.id);
        notifications = addNotificationInternal(
          notifications,
          `New Job Assigned — ${id}`,
          `${payload.serviceName} (${payload.subService}) in PIN ${payload.pinCode}.`,
          'SMS',
          provUser?.id,
          'provider'
        );
      }
      return {
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        notifications,
      };
    });

    pushToast(`Ticket ${id} created! ${matchedTech ? `Assigned to ${matchedTech.name}.` : ''}`);
    return newBooking;
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus, extra?: Partial<Booking>) => {
    setState((prev) => {
      const target = prev.bookings.find((b) => b.id === bookingId);
      const updated = prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, ...extra, status, updatedAt: nowTimestamp() } : b
      );
      const notifications = target
        ? addNotificationInternal(
            prev.notifications,
            `Ticket ${bookingId} — ${status}`,
            `Status updated to ${status} for ${target.serviceName}.`,
            'WhatsApp',
            target.userId,
            target.source
          )
        : prev.notifications;
      return { ...prev, bookings: updated, notifications };
    });
    pushToast(`Ticket ${bookingId} updated to ${status}.`);
  };

  const assignTechnician = (bookingId: string, technicianId: string) => {
    const tech = state.technicians.find((t) => t.id === technicianId);
    if (!tech) return;
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              technicianId: tech.id,
              technicianName: tech.name,
              status: b.status === 'Pending' ? 'Assigned' : b.status,
              updatedAt: nowTimestamp(),
            }
          : b
      ),
      notifications: addNotificationInternal(
        prev.notifications,
        `Technician Assigned — ${bookingId}`,
        `${tech.name} has been assigned to ticket ${bookingId}.`,
        'SMS',
        undefined,
        'customer'
      ),
    }));
    pushToast(`${tech.name} assigned to ${bookingId}.`);
  };

  const cancelBooking = (bookingId: string, reason: string) => {
    updateBookingStatus(bookingId, 'Cancelled', { cancelledReason: reason });
  };

  const rescheduleBooking = (bookingId: string, preferredDate: string, preferredTime: string) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, preferredDate, preferredTime, updatedAt: nowTimestamp() }
          : b
      ),
    }));
    pushToast(`Ticket ${bookingId} rescheduled to ${preferredDate} (${preferredTime}).`);
  };

  const completeBookingWithOtp = (bookingId: string, otp: string, afterImage?: string) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return { ok: false, error: 'Booking not found.' };
    if (otp.trim() !== booking.completionOtp) {
      return { ok: false, error: `Invalid OTP. Ask customer for the 4-digit OTP (Demo: ${booking.completionOtp}).` };
    }
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'Completed',
              afterImage: afterImage ?? b.afterImage,
              quoteStatus: b.invoiceAmount ? 'Paid' : b.quoteStatus,
              updatedAt: nowTimestamp(),
            }
          : b
      ),
      technicians: prev.technicians.map((t) =>
        t.id === booking.technicianId
          ? {
              ...t,
              completedJobs: t.completedJobs + 1,
              earningsTotal: t.earningsTotal + (booking.invoiceAmount ?? 500),
            }
          : t
      ),
      notifications: addNotificationInternal(
        prev.notifications,
        `Job Completed — ${bookingId}`,
        `OTP verified! ${booking.serviceName} is completed. You can now rate your experience.`,
        'WhatsApp',
        booking.userId,
        booking.source
      ),
    }));
    pushToast(`OTP verified! Ticket ${bookingId} marked Completed.`);
    return { ok: true };
  };

  const addReview: AppContextValue['addReview'] = (review) => {
    const newRev: CustomerReview = {
      ...review,
      id: 'rev-' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      status: 'Pending',
    };
    setState((prev) => ({
      ...prev,
      reviews: [newRev, ...prev.reviews],
      bookings: review.bookingId
        ? prev.bookings.map((b) => (b.id === review.bookingId ? { ...b, reviewSubmitted: true } : b))
        : prev.bookings,
      notifications: addNotificationInternal(
        prev.notifications,
        'New Review Pending Approval',
        `${review.customerName} submitted a ${review.rating}-star review for ${review.serviceName}.`,
        'In-App',
        undefined,
        'admin'
      ),
    }));
    pushToast('Thank you! Your review is submitted for admin verification.');
  };

  const moderateReview = (reviewId: string, status: 'Approved' | 'Rejected') => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) => (r.id === reviewId ? { ...r, status } : r)),
    }));
    pushToast(`Review marked as ${status}.`);
  };

  const deleteReview = (reviewId: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== reviewId),
    }));
    pushToast('Review deleted.', 'info');
  };

  const saveService = (service: ServiceCategory) => {
    setState((prev) => {
      const exists = prev.services.some((s) => s.id === service.id);
      return {
        ...prev,
        services: exists
          ? prev.services.map((s) => (s.id === service.id ? service : s))
          : [...prev.services, service],
      };
    });
    pushToast(`Service "${service.name}" saved.`);
  };

  const deleteService = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.filter((s) => s.id !== serviceId),
    }));
    pushToast('Service removed.', 'info');
  };

  const addPinCode = (pin: PinCodeArea) => {
    setState((prev) => {
      const exists = prev.pinCodes.some((p) => p.pin === pin.pin);
      return {
        ...prev,
        pinCodes: exists
          ? prev.pinCodes.map((p) => (p.pin === pin.pin ? pin : p))
          : [pin, ...prev.pinCodes],
      };
    });
    pushToast(`PIN Code ${pin.pin} saved.`);
  };

  const deletePinCode = (pin: string) => {
    setState((prev) => ({
      ...prev,
      pinCodes: prev.pinCodes.filter((p) => p.pin !== pin),
    }));
  };

  const updateTechnician = (techId: string, updates: Partial<Technician>) => {
    setState((prev) => ({
      ...prev,
      technicians: prev.technicians.map((t) => (t.id === techId ? { ...t, ...updates } : t)),
    }));
    pushToast('Technician profile updated.');
  };

  const addVlog = (vlog: Omit<VlogItem, 'id' | 'views'>) => {
    setState((prev) => ({
      ...prev,
      vlogs: [{ ...vlog, id: 'vlog-' + Date.now(), views: 1 }, ...prev.vlogs],
    }));
    pushToast('New vlog published to homepage!');
  };

  const deleteVlog = (id: string) => {
    setState((prev) => ({
      ...prev,
      vlogs: prev.vlogs.filter((v) => v.id !== id),
    }));
    pushToast('Vlog deleted.', 'info');
  };

  const addFaq = (faq: Omit<ChatbotFAQ, 'id'>) => {
    setState((prev) => ({
      ...prev,
      faqs: [{ ...faq, id: 'faq-' + Date.now() }, ...prev.faqs],
    }));
    pushToast('Chatbot FAQ added.');
  };

  const deleteFaq = (id: string) => {
    setState((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((f) => f.id !== id),
    }));
  };

  const addComplaint: AppContextValue['addComplaint'] = (payload) => {
    const newCmp: Complaint = {
      ...payload,
      id: `CMP-2026-0${state.complaints.length + 1}`,
      status: 'Open',
      createdAt: nowTimestamp(),
    };
    setState((prev) => ({
      ...prev,
      complaints: [newCmp, ...prev.complaints],
      notifications: addNotificationInternal(
        prev.notifications,
        `New Complaint ${newCmp.id}`,
        `${payload.userName}: ${payload.subject}`,
        'In-App',
        undefined,
        'admin'
      ),
    }));
    pushToast(`Complaint ${newCmp.id} registered.`);
    return newCmp;
  };

  const updateComplaint = (id: string, updates: Partial<Complaint>) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
    pushToast(`Complaint ${id} updated.`);
  };

  const addLead: AppContextValue['addLead'] = (payload) => {
    const newLead: LeadInquiry = {
      ...payload,
      id: `LEAD-${101 + state.leads.length}`,
      status: 'New',
      createdAt: nowTimestamp(),
    };
    setState((prev) => ({
      ...prev,
      leads: [newLead, ...prev.leads],
    }));
    pushToast('Inquiry received! Our team will contact you shortly.');
  };

  const updateLeadStatus = (id: string, status: LeadInquiry['status']) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === id ? { ...l, status } : l)),
    }));
  };

  const markNotificationsRead = (userId?: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        !userId || n.userId === userId ? { ...n, read: true } : n
      ),
    }));
  };

  const sendBroadcastNotification = (
    title: string,
    message: string,
    channel: NotificationItem['channel'],
    role?: UserRole
  ) => {
    setState((prev) => ({
      ...prev,
      notifications: addNotificationInternal(prev.notifications, title, message, channel, undefined, role),
    }));
    pushToast(`${channel} notification queued & logged.`);
  };

  const updateCMS = (updates: Partial<SiteCMS>) => {
    setState((prev) => ({ ...prev, cms: { ...prev.cms, ...updates } }));
    pushToast('Website CMS updated live!');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    setView('home');
    pushToast('All demo data reset to defaults.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        view,
        setView,
        authPreferredRole,
        setAuthPreferredRole,
        authInitialMode,
        setAuthInitialMode,
        openAuth,
        bookingModalServiceId,
        openBookingModal,
        closeBookingModal,
        bookingPrefill,
        qrModalOpen,
        setQrModalOpen,
        chatbotOpen,
        setChatbotOpen,
        toasts,
        pushToast,
        dismissToast,
        login,
        loginOtpDemo,
        demoLogin,
        register,
        logout,
        updateProfile,
        addSavedAddress,
        removeSavedAddress,
        addClientSite,
        createBooking,
        updateBookingStatus,
        assignTechnician,
        cancelBooking,
        rescheduleBooking,
        completeBookingWithOtp,
        addReview,
        moderateReview,
        deleteReview,
        saveService,
        deleteService,
        addPinCode,
        deletePinCode,
        updateTechnician,
        addVlog,
        deleteVlog,
        addFaq,
        deleteFaq,
        addComplaint,
        updateComplaint,
        addLead,
        updateLeadStatus,
        markNotificationsRead,
        sendBroadcastNotification,
        updateCMS,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
