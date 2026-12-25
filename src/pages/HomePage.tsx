import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Factory,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Play,
  QrCode,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  UserCheck,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ServiceIcon } from '../components/ServiceIcon';
import { BrandLogo } from '../components/BrandLogo';
import { VlogItem } from '../types';

function getYoutubeEmbed(url?: string): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/);
  return m ? `https://www.youtube.com/embed/${m[1]}?autoplay=1` : null;
}

export const HomePage: React.FC = () => {
  const {
    cms,
    services,
    pinCodes,
    technicians,
    reviews,
    vlogs,
    bookings,
    currentUser,
    openBookingModal,
    openAuth,
    setQrModalOpen,
    setChatbotOpen,
    addLead,
    addReview,
    pushToast,
    setView,
  } = useApp();

  // PIN Search
  const [pinInput, setPinInput] = useState('201014');
  const [searchedPin, setSearchedPin] = useState<string | null>(null);

  // Review filter & modal
  const [reviewFilter, setReviewFilter] = useState('All');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Vlogs filter & playback modal
  const [vlogCategory, setVlogCategory] = useState('All');
  const [activeVlog, setActiveVlog] = useState<VlogItem | null>(null);

  // Contact form
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactType, setContactType] = useState<'Customer Inquiry' | 'Corporate / B2B' | 'OEM Partnership' | 'Technician Onboarding'>('Customer Inquiry');
  const [contactMsg, setContactMsg] = useState('');

  const activeServices = useMemo(() => services.filter((s) => s.active), [services]);

  const pinResults = useMemo(() => {
    if (!searchedPin) return null;
    const area = pinCodes.find((p) => p.pin === searchedPin);
    const matchingTechs = technicians.filter((t) => t.active && t.pinCodes.includes(searchedPin));
    const availableCategoryIds = Array.from(new Set(matchingTechs.flatMap((t) => t.skills)));
    const availableCategories = availableCategoryIds
      .map((id) => activeServices.find((s) => s.id === id))
      .filter(Boolean);
    return { pin: searchedPin, area, techs: matchingTechs, categories: availableCategories };
  }, [searchedPin, pinCodes, technicians, activeServices]);

  const handlePinSearch = (e?: React.FormEvent, override?: string) => {
    e?.preventDefault();
    const clean = (override ?? pinInput).replace(/\D/g, '').slice(0, 6);
    if (clean.length !== 6) {
      pushToast('Please enter a valid 6-digit PIN Code (e.g., 201014).', 'error');
      return;
    }
    setPinInput(clean);
    setSearchedPin(clean);
  };

  const approvedReviews = useMemo(
    () =>
      reviews
        .filter((r) => r.status === 'Approved')
        .filter((r) => reviewFilter === 'All' || r.serviceName === reviewFilter),
    [reviews, reviewFilter]
  );

  const avgRating = useMemo(() => {
    const app = reviews.filter((r) => r.status === 'Approved');
    if (app.length === 0) return '4.8';
    return (app.reduce((acc, r) => acc + r.rating, 0) / app.length).toFixed(1);
  }, [reviews]);

  const eligibleCompletedBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status === 'Completed' &&
          !b.reviewSubmitted &&
          (!currentUser || b.userId === currentUser.id || currentUser.role === 'admin')
      ),
    [bookings, currentUser]
  );

  const filteredVlogs = useMemo(
    () => vlogs.filter((v) => vlogCategory === 'All' || v.category === vlogCategory),
    [vlogs, vlogCategory]
  );

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const booking = bookings.find((b) => b.id === selectedBookingForReview);
    if (!booking || !reviewText.trim()) return;
    addReview({
      bookingId: booking.id,
      userId: currentUser?.id ?? booking.userId,
      customerName: currentUser?.name ?? booking.customerName,
      rating: reviewRating,
      feedback: reviewText.trim(),
      serviceName: booking.serviceName,
    });
    setReviewModalOpen(false);
    setReviewText('');
    setSelectedBookingForReview('');
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim() || !contactMsg.trim()) return;
    addLead({
      name: contactName.trim(),
      phone: contactPhone.trim(),
      email: contactEmail.trim() || 'not-provided@onit.services',
      type: contactType,
      message: contactMsg.trim(),
    });
    setContactName('');
    setContactPhone('');
    setContactEmail('');
    setContactMsg('');
  };

  const handleShareVlog = (vlog: VlogItem) => {
    const shareText = `${vlog.title} — ONIT Vlogs`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} (${vlog.youtubeUrl || window.location.href})`);
    }
    pushToast('Vlog link copied to clipboard!');
  };

  const qrUrl = cms.qrRedirectBase || `${window.location.origin}/#book`;

  return (
    <div id="home" className="w-full overflow-x-clip">
      {/* ==================== 1. HERO + TOP QR CODE + PIN SEARCH ==================== */}
      <section className="relative bg-onit-black text-white bg-grid-dark overflow-hidden">
        {/* Ambient Teal Glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-onit-cyan/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 w-[28rem] h-[28rem] rounded-full bg-onit-teal/20 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-8 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-onit-cyan/30 text-xs sm:text-sm font-medium text-cyan-200">
                <Sparkles className="w-3.5 h-3.5 text-onit-cyan" />
                <span>Verified Multi-Service Platform • Zero Upfront Booking Fees</span>
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08]">
                {cms.heroHeading}
              </h1>

              <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
                {cms.heroSubheading}
              </p>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => openBookingModal()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-onit-cyan hover:bg-cyan-400 text-onit-black font-display font-bold text-sm sm:text-base shadow-lg shadow-cyan-500/20 transition"
                >
                  <span>Book a Service</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openAuth('customer', 'signup')}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm sm:text-base transition"
                >
                  <span>Login / Create Account</span>
                </button>
                <a
                  href={`tel:${cms.phonePrimary}`}
                  className="inline-flex items-center gap-2 px-4 py-3.5 rounded-xl text-slate-200 hover:text-onit-cyan text-sm font-medium transition"
                >
                  <Phone className="w-4 h-4 text-onit-cyan" />
                  <span>{cms.phonePrimary}</span>
                </a>
              </div>

              {/* PIN Code Based Service Search Bar */}
              <div className="pt-2">
                <form
                  onSubmit={handlePinSearch}
                  className="bg-white rounded-2xl p-2 shadow-2xl border border-white/10 flex flex-col sm:flex-row gap-2 max-w-2xl"
                >
                  <div className="relative flex-1 flex items-center">
                    <MapPin className="w-5 h-5 text-onit-teal ml-3 shrink-0" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                      placeholder="Enter 6-digit PIN Code (e.g., 201014)"
                      className="w-full px-3 py-3 text-sm sm:text-base font-medium text-onit-black placeholder:text-slate-400 outline-none bg-transparent"
                      aria-label="Search technicians by PIN code"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition shrink-0"
                  >
                    <Search className="w-4 h-4" />
                    <span>Check Availability</span>
                  </button>
                </form>

                {/* Quick Demo PIN Chips */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-300">
                  <span className="text-slate-400">Try PIN:</span>
                  {['201014', '201301', '110092', '122001'].map((pin) => {
                    const area = pinCodes.find((p) => p.pin === pin);
                    return (
                      <button
                        key={pin}
                        type="button"
                        onClick={() => handlePinSearch(undefined, pin)}
                        className={`px-2.5 py-1 rounded-full border transition ${
                          searchedPin === pin
                            ? 'bg-onit-cyan text-onit-black border-onit-cyan font-bold'
                            : 'bg-white/5 border-white/15 text-slate-200 hover:border-onit-cyan hover:text-onit-cyan'
                        }`}
                      >
                        {pin} {area ? `(${area.area.split('&')[0].trim()})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Prominent QR Code Card at the TOP (PDF requirement) */}
            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="w-full max-w-sm rounded-3xl bg-white text-onit-black p-6 shadow-2xl border-2 border-onit-cyan/40 relative animate-float">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-onit-ice text-onit-teal text-[11px] font-bold uppercase tracking-wider">
                    <QrCode className="w-3.5 h-3.5" />
                    Quick Book QR
                  </span>
                  <button
                    onClick={() => setQrModalOpen(true)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-onit-teal hover:bg-onit-ice transition"
                    title="Enlarge QR Code"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>

                <h2 className="font-display font-extrabold text-xl text-onit-black leading-tight">
                  Scan the QR to Book the Service
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  Scan the QR code, select the service and book your ticket.
                </p>

                <div className="mt-4 p-4 rounded-2xl bg-onit-surface border border-slate-200 flex flex-col items-center">
                  <QRCodeSVG
                    value={qrUrl}
                    size={168}
                    level="H"
                    fgColor="#0A0F14"
                    bgColor="#FFFFFF"
                    className="rounded-lg bg-white p-2 shadow-sm"
                  />
                  <span className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Zero Upfront Fee • Instant Ticket ID
                  </span>
                </div>

                <button
                  onClick={() => openBookingModal()}
                  className="mt-4 w-full py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition flex items-center justify-center gap-2"
                >
                  <span>Or Click to Book Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Live PIN Search Results Panel */}
          {pinResults && (
            <div className="mt-8 rounded-3xl bg-white text-onit-black p-5 sm:p-7 shadow-2xl border border-onit-cyan/30 animate-slide-up">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-onit-teal text-white text-xs font-mono font-bold">
                      PIN {pinResults.pin}
                    </span>
                    {pinResults.area && (
                      <span className="text-sm font-semibold text-slate-700">
                        {pinResults.area.area}, {pinResults.area.city} ({pinResults.area.state})
                      </span>
                    )}
                  </div>
                  <h3 className="font-display font-bold text-xl sm:text-2xl mt-2">
                    {pinResults.techs.length > 0
                      ? `${pinResults.techs.length} ONIT-Listed Technicians Available`
                      : 'Request Coverage for This PIN Code'}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-500 mt-0.5 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-onit-teal shrink-0" />
                    For privacy, technicians’ personal contact details are never shown publicly and are shared only after confirmed booking.
                  </p>
                </div>
                <button
                  onClick={() => setSearchedPin(null)}
                  className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-onit-black transition"
                  aria-label="Close PIN results"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {pinResults.techs.length > 0 ? (
                <>
                  {/* Available categories */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {pinResults.categories.map((cat) =>
                      cat ? (
                        <button
                          key={cat.id}
                          onClick={() => openBookingModal(cat.id, { pinCode: pinResults.pin })}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-onit-ice hover:bg-onit-teal text-onit-teal hover:text-white text-xs font-semibold transition"
                        >
                          <ServiceIcon name={cat.icon} className="w-3.5 h-3.5" />
                          {cat.name}
                        </button>
                      ) : null
                    )}
                  </div>

                  {/* Technician Cards (NO phone/email!) */}
                  <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {pinResults.techs.map((tech) => (
                      <div
                        key={tech.id}
                        className="rounded-2xl border border-slate-200 bg-onit-surface/70 p-4 flex flex-col justify-between gap-3 hover:border-onit-teal/40 transition"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-onit-black text-onit-cyan font-display font-bold flex items-center justify-center text-sm shrink-0">
                                {tech.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                              </div>
                              <div>
                                <p className="font-display font-bold text-sm text-onit-black">{tech.name}</p>
                                <p className="text-[11px] text-slate-500">
                                  {tech.experienceYears} yrs exp • {tech.completedJobs} jobs
                                </p>
                              </div>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold shrink-0">
                              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                              {tech.rating.toFixed(1)}
                            </span>
                          </div>

                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {tech.skills.map((sid) => {
                              const s = services.find((x) => x.id === sid);
                              return (
                                <span
                                  key={sid}
                                  className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                                >
                                  {s?.name ?? sid}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/70">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                              tech.availability === 'Available Now' ? 'text-emerald-700' : 'text-amber-700'
                            }`}
                          >
                            <span
                              className={`w-2 h-2 rounded-full ${
                                tech.availability === 'Available Now' ? 'bg-emerald-500' : 'bg-amber-500'
                              }`}
                            />
                            {tech.availability}
                          </span>
                          <button
                            onClick={() => openBookingModal(tech.skills[0], { pinCode: pinResults.pin })}
                            className="text-xs font-bold text-onit-teal hover:underline"
                          >
                            Book Service →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-onit-surface p-5 rounded-2xl">
                  <p className="text-sm text-slate-600">
                    No instant roster match for <strong>{pinResults.pin}</strong> yet, but we are actively expanding! Submit a booking request and our admin desk will assign a standby technician.
                  </p>
                  <button
                    onClick={() => openBookingModal('electrician', { pinCode: pinResults.pin })}
                    className="px-5 py-2.5 rounded-xl bg-onit-teal text-white text-sm font-semibold shrink-0 hover:bg-onit-tealDark transition"
                  >
                    Request Service
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Clean Trust Strip */}
          <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-onit-cyan">{avgRating} ★</p>
              <p className="text-xs sm:text-sm text-slate-400">Verified Customer Rating</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-white">9 Categories</p>
              <p className="text-xs sm:text-sm text-slate-400">Home, Tech & Logistics</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-white">4 Portals</p>
              <p className="text-xs sm:text-sm text-slate-400">Customer, B2B, OEM, Tech</p>
            </div>
            <div>
              <p className="font-display font-extrabold text-2xl sm:text-3xl text-onit-cyan">Zero Fees</p>
              <p className="text-xs sm:text-sm text-slate-400">Upfront Online Booking</p>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. ALL SERVICES (9 CATEGORIES, NO ₹99!) ==================== */}
      <section id="services" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-onit-teal">
                All Services
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-onit-black mt-1">
                One platform. Every essential service.
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mt-2 max-w-xl">
                Click any category to open its tailored booking form. No confusing booking charges—receive a clear estimate on inspection before work begins.
              </p>
            </div>
            <button
              onClick={() => openBookingModal()}
              className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-onit-ice text-onit-teal hover:bg-onit-teal hover:text-white font-semibold text-sm transition"
            >
              <span>Quick Booking Form</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeServices.map((service) => (
              <button
                key={service.id}
                onClick={() => openBookingModal(service.id)}
                className="group text-left rounded-3xl bg-white border border-slate-200 hover:border-onit-teal/50 shadow-soft hover:shadow-card overflow-hidden transition-all duration-300 flex flex-col"
              >
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-onit-black/75 via-onit-black/20 to-transparent" />
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
                    <span className="w-10 h-10 rounded-xl bg-white text-onit-teal shadow-md flex items-center justify-center">
                      <ServiceIcon name={service.icon} className="w-5 h-5" />
                    </span>
                    {service.popular && (
                      <span className="px-2.5 py-1 rounded-full bg-onit-cyan text-onit-black text-[11px] font-bold">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-white">
                    <h3 className="font-display font-bold text-xl">{service.name}</h3>
                    <span className="inline-flex items-center gap-1 text-[11px] bg-black/50 backdrop-blur px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3 text-onit-cyan" />
                      {service.turnaround}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-sm font-semibold text-onit-teal">{service.tagline}</p>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {service.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Quote on Inspection
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-onit-black group-hover:text-onit-teal transition">
                      <span>Book Now</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 3. SIMPLE 3-STEP FLOW ==================== */}
      <section className="py-16 bg-onit-surface border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-onit-teal">
              Simple & Transparent
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-onit-black mt-1">
              Booked in 3 effortless steps
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Search PIN or Scan QR',
                desc: 'Check verified technician availability in your area or jump straight from the QR code to your service form.',
                icon: QrCode,
              },
              {
                step: '02',
                title: 'Verify OTP & Get Ticket ID',
                desc: 'Submit your tailored request with zero online booking fee. Receive an instant Ticket ID and assigned specialist.',
                icon: UserCheck,
              },
              {
                step: '03',
                title: 'Approve Quote & Close with OTP',
                desc: 'Approve the transparent estimate on site, track progress live in your dashboard, and share your OTP only when satisfied.',
                icon: CheckCircle2,
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-soft relative"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-onit-ice text-onit-teal flex items-center justify-center">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="font-display font-extrabold text-3xl text-slate-200">
                    {item.step}
                  </span>
                </div>
                <h3 className="font-display font-bold text-lg text-onit-black">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 4. FOUR DEDICATED LOGIN PORTALS ==================== */}
      <section className="py-16 sm:py-20 bg-onit-black text-white bg-grid-dark">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-onit-cyan">
                Dedicated Role-Based Access
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
                Four specialized portals. One ecosystem.
              </h2>
              <p className="text-slate-300 text-sm sm:text-base mt-2 max-w-xl">
                Whether you’re booking for home, managing multi-site corporate facilities, handling OEM warranty calls, or delivering services as a technician.
              </p>
            </div>
            <button
              onClick={() => openAuth('admin', 'login')}
              className="self-start md:self-auto px-4 py-2 rounded-xl border border-white/20 hover:border-onit-cyan text-xs font-semibold text-slate-200 hover:text-onit-cyan transition"
            >
              Super Admin Login →
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                role: 'customer' as const,
                title: 'Customer Login',
                desc: 'Book home services, track live tickets, save addresses, re-book & submit verified reviews.',
                icon: Users,
                badge: 'Individuals',
              },
              {
                role: 'client' as const,
                title: 'Client Login (B2B)',
                desc: 'Corporate bulk bookings, multi-site management, invoices, complaints & business reports.',
                icon: Building2,
                badge: 'Corporate',
              },
              {
                role: 'oem' as const,
                title: 'OEM & Manufacturers',
                desc: 'Warranty/non-warranty calls, bulk ticket generation, TAT monitoring & MIS reports.',
                icon: Factory,
                badge: 'Brands',
              },
              {
                role: 'provider' as const,
                title: 'Service Providers',
                desc: 'Accept/reject assigned jobs, KYC upload, OTP job completion, photos & earnings history.',
                icon: Wrench,
                badge: 'Technicians',
              },
            ].map((p) => (
              <div
                key={p.role}
                className="rounded-3xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-onit-cyan/50 p-6 flex flex-col justify-between transition"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-2xl bg-onit-cyan/15 text-onit-cyan flex items-center justify-center">
                      <p.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-200 bg-onit-cyan/10 px-2.5 py-1 rounded-full">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-lg">{p.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">{p.desc}</p>
                </div>
                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => openAuth(p.role, 'login')}
                    className="flex-1 py-2.5 rounded-xl bg-onit-cyan hover:bg-cyan-400 text-onit-black text-xs font-bold transition"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => openAuth(p.role, 'signup')}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition"
                  >
                    Sign Up
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 5. CUSTOMER RATINGS & REVIEWS ==================== */}
      <section id="reviews" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-onit-teal">
                Verified Feedback
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-onit-black mt-1">
                Customer Ratings & Reviews
              </h2>
              <p className="text-slate-600 text-sm mt-1.5">
                Only genuine reviews from completed bookings are published after admin approval.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-50 border border-amber-200">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <span className="font-display font-extrabold text-lg text-onit-black">{avgRating}</span>
                <span className="text-xs text-slate-600">/ 5 average</span>
              </div>
              <button
                onClick={() => {
                  if (!currentUser) {
                    pushToast('Please log in to review a completed booking.', 'info');
                    openAuth('customer', 'login');
                  } else if (eligibleCompletedBookings.length === 0) {
                    pushToast('Only customers with unreviewed completed bookings can submit a review.', 'info');
                    setView('dashboard');
                  } else {
                    setSelectedBookingForReview(eligibleCompletedBookings[0].id);
                    setReviewModalOpen(true);
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white text-sm font-semibold transition"
              >
                Write a Review
              </button>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['All', ...activeServices.map((s) => s.name)].map((cat) => (
              <button
                key={cat}
                onClick={() => setReviewFilter(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                  reviewFilter === cat
                    ? 'bg-onit-black text-white'
                    : 'bg-onit-surface text-slate-600 hover:bg-onit-ice hover:text-onit-teal'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {approvedReviews.length > 0 ? (
              approvedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-3xl bg-onit-surface border border-slate-200/80 p-5 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rev.rating
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-onit-teal">
                        {rev.serviceName}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">“{rev.feedback}”</p>
                  </div>

                  <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between">
                    <div>
                      <p className="font-display font-bold text-sm text-onit-black">{rev.customerName}</p>
                      <p className="text-[11px] text-slate-500">{rev.date}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full py-10 text-center text-slate-500 bg-onit-surface rounded-2xl">
                No approved reviews yet for this category.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== 6. ONIT VLOGS / VIDEOS SECTION ==================== */}
      <section id="vlogs" className="py-16 sm:py-20 bg-onit-surface border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-onit-teal">
                Watch & Learn
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-onit-black mt-1">
                ONIT Vlogs
              </h2>
              <p className="text-slate-600 text-sm mt-1.5">
                Service tips, technician stories, customer awareness, and community drives.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {['All', 'Service Tips', 'Customer Awareness', 'Technician Stories', 'ONIT Activities'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setVlogCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                    vlogCategory === cat
                      ? 'bg-onit-teal text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:border-onit-teal hover:text-onit-teal'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredVlogs.map((vlog) => (
              <div
                key={vlog.id}
                className="group rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-soft hover:shadow-card transition flex flex-col"
              >
                <div
                  onClick={() => setActiveVlog(vlog)}
                  className="relative h-44 bg-onit-black overflow-hidden cursor-pointer"
                >
                  <img
                    src={vlog.thumbnail}
                    alt={vlog.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-onit-black/30 group-hover:bg-onit-black/20 transition flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-onit-cyan text-onit-black shadow-lg flex items-center justify-center group-hover:scale-110 transition">
                      <Play className="w-5 h-5 fill-onit-black ml-0.5" />
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-black/75 text-white text-[11px] font-mono">
                    {vlog.duration}
                  </span>
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-white/95 text-onit-teal text-[10px] font-bold">
                    {vlog.category}
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3
                      onClick={() => setActiveVlog(vlog)}
                      className="font-display font-bold text-sm sm:text-base text-onit-black line-clamp-2 cursor-pointer hover:text-onit-teal transition"
                    >
                      {vlog.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">{vlog.description}</p>
                  </div>
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{vlog.publishedAt}</span>
                    <button
                      onClick={() => handleShareVlog(vlog)}
                      className="inline-flex items-center gap-1 font-semibold text-onit-teal hover:underline"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      Share
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 7. ABOUT ONIT ==================== */}
      <section id="about" className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-onit-teal">
              About ONIT Services
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-onit-black leading-tight">
              {cms.aboutHeading}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              {cms.aboutBody}
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {[
                { title: 'Zero Hidden Fees', desc: 'Transparent on-site quotes before work begins.' },
                { title: 'Privacy First', desc: 'Technician numbers stay private until booking.' },
                { title: 'OTP-Closed Jobs', desc: 'Jobs finish only when you share your OTP.' },
                { title: 'Centralized Admin', desc: 'Real-time dispatch across all 4 user portals.' },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-onit-teal shrink-0 mt-0.5" />
                  <div>
                    <p className="font-display font-bold text-sm text-onit-black">{item.title}</p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-onit-black text-white p-8 sm:p-10 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-56 h-56 rounded-full bg-onit-cyan/20 blur-3xl" />
              <BrandLogo variant="dark-bg" size="md" />
              <p className="font-display font-bold text-2xl mt-5 text-onit-cyan">
                “Ab har kaam bahut asaan.”
              </p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                Need instant help choosing a service, checking PIN code coverage, or tracking a ticket? Launch our integrated AI assistant anytime.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => setChatbotOpen(true)}
                  className="px-5 py-2.5 rounded-xl bg-onit-cyan hover:bg-cyan-400 text-onit-black text-sm font-bold transition"
                >
                  Ask ONIT AI Assistant
                </button>
                <button
                  onClick={() => openAuth('provider', 'signup')}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition"
                >
                  Join as Technician
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 8. CONTACT US & FOOTER ==================== */}
      <section id="contact" className="py-16 sm:py-20 bg-onit-surface border-t border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-5">
            <span className="text-xs font-bold uppercase tracking-widest text-onit-teal">
              Contact Us
            </span>
            <h2 className="font-display font-extrabold text-3xl text-onit-black">
              Let’s make work easier together.
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Reach out for home service support, corporate AMC partnerships, OEM after-sales onboarding, or technician registration.
            </p>
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-onit-teal flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Office Address</p>
                  <p className="text-sm font-medium text-onit-black">{cms.officeAddress}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-onit-teal flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Contact Numbers</p>
                  <p className="text-sm font-medium text-onit-black">
                    <a href={`tel:${cms.phonePrimary}`} className="hover:text-onit-teal">{cms.phonePrimary}</a>,{' '}
                    <a href={`tel:${cms.phoneSecondary}`} className="hover:text-onit-teal">{cms.phoneSecondary}</a>
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-onit-teal flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">Email</p>
                  <a href={`mailto:${cms.email}`} className="text-sm font-medium text-onit-black hover:text-onit-teal">
                    {cms.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-soft space-y-4"
            >
              <h3 className="font-display font-bold text-xl text-onit-black">Send an Inquiry</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="Full Name *"
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                />
                <input
                  required
                  type="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder="Mobile Number *"
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Email Address (Optional)"
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                />
                <select
                  value={contactType}
                  onChange={(e) => setContactType(e.target.value as typeof contactType)}
                  className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                >
                  <option>Customer Inquiry</option>
                  <option>Corporate / B2B</option>
                  <option>OEM Partnership</option>
                  <option>Technician Onboarding</option>
                </select>
              </div>
              <textarea
                rows={4}
                required
                value={contactMsg}
                onChange={(e) => setContactMsg(e.target.value)}
                placeholder="How can ONIT Services help you? *"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 resize-none"
              />
              <button
                type="submit"
                className="w-full sm:w-auto px-7 py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
              >
                Submit Inquiry
              </button>
            </form>
          </div>
        </div>
      </section>

      <footer className="bg-onit-black text-slate-300 pt-12 pb-20 sm:pb-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/10">
            <div className="space-y-3">
              <BrandLogo variant="dark-bg" size="md" />
              <p className="text-xs text-slate-400 leading-relaxed">
                Ab har kaam bahut asaan. Connecting customers, B2B clients, OEMs, and skilled technicians on one trusted platform.
              </p>
            </div>
            <div>
              <h4 className="font-display font-bold text-white text-sm mb-3">Quick Links</h4>
              <ul className="space-y-2 text-xs">
                <li><a href="#home" className="hover:text-onit-cyan">Home</a></li>
                <li><a href="#services" className="hover:text-onit-cyan">Our Services</a></li>
                <li><a href="#about" className="hover:text-onit-cyan">About Us</a></li>
                <li><a href="#reviews" className="hover:text-onit-cyan">Customer Reviews</a></li>
                <li><a href="#vlogs" className="hover:text-onit-cyan">ONIT Vlogs</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-bold text-white text-sm mb-3">Portals</h4>
              <ul className="space-y-2 text-xs">
                <li><button onClick={() => openAuth('customer', 'login')} className="hover:text-onit-cyan">Customer Dashboard</button></li>
                <li><button onClick={() => openAuth('client', 'login')} className="hover:text-onit-cyan">Corporate / Client Portal</button></li>
                <li><button onClick={() => openAuth('oem', 'login')} className="hover:text-onit-cyan">OEM & Manufacturer Portal</button></li>
                <li><button onClick={() => openAuth('provider', 'login')} className="hover:text-onit-cyan">Service Provider Portal</button></li>
                <li><button onClick={() => openAuth('admin', 'login')} className="hover:text-onit-cyan">Super Admin Dashboard</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-display font-bold text-white text-sm mb-3">Reach Us</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{cms.officeAddress}</p>
              <p className="text-xs text-slate-300 mt-2">{cms.phonePrimary}, {cms.phoneSecondary}</p>
              <p className="text-xs text-onit-cyan mt-1">{cms.email}</p>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} ONIT Services. All rights reserved.</p>
            <p className="pr-0 sm:pr-32">Transparent inspection-based pricing • Zero hidden fees</p>
          </div>
        </div>
      </footer>

      {/* ==================== REVIEW MODAL ==================== */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onit-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleReviewSubmit}
            className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl space-y-4 animate-slide-up"
          >
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display font-bold text-xl text-onit-black">Rate Completed Service</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Completed Booking</label>
              <select
                value={selectedBookingForReview}
                onChange={(e) => setSelectedBookingForReview(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {eligibleCompletedBookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} — {b.serviceName} ({b.preferredDate})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Your Rating</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Feedback</label>
              <textarea
                rows={3}
                required
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share your experience with the technician and service..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-onit-teal resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
            >
              Submit for Approval
            </button>
          </form>
        </div>
      )}

      {/* ==================== VLOG PLAYBACK MODAL ==================== */}
      {activeVlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onit-black/85 backdrop-blur-sm">
          <div className="relative w-full max-w-3xl bg-onit-black rounded-3xl overflow-hidden shadow-2xl border border-white/15 animate-slide-up">
            <button
              onClick={() => setActiveVlog(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-onit-cyan hover:text-onit-black transition"
              aria-label="Close video player"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="aspect-video w-full bg-black relative">
              {getYoutubeEmbed(activeVlog.youtubeUrl) ? (
                <iframe
                  src={getYoutubeEmbed(activeVlog.youtubeUrl)!}
                  title={activeVlog.title}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center">
                  <img
                    src={activeVlog.thumbnail}
                    alt={activeVlog.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-35"
                  />
                  <div className="relative z-10">
                    <Play className="w-12 h-12 mx-auto text-onit-cyan mb-2" />
                    <p className="font-semibold">Video Preview Ready ({activeVlog.duration})</p>
                  </div>
                </div>
              )}
            </div>
            <div className="p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-onit-cyan">
                  {activeVlog.category} • {activeVlog.publishedAt}
                </span>
                <h3 className="font-display font-bold text-lg sm:text-xl mt-1">{activeVlog.title}</h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5">{activeVlog.description}</p>
              </div>
              <button
                onClick={() => handleShareVlog(activeVlog)}
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-onit-cyan hover:text-onit-black text-xs font-semibold transition"
              >
                <Share2 className="w-4 h-4" />
                Share Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
