import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  ImagePlus,
  LayoutDashboard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Booking } from '../types';
import { ServiceIcon } from './ServiceIcon';

const TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:00 AM - 01:00 PM',
  '01:00 PM - 03:00 PM',
  '03:00 PM - 05:00 PM',
  '05:00 PM - 07:00 PM',
];

export const BookingModal: React.FC = () => {
  const {
    services,
    pinCodes,
    technicians,
    currentUser,
    bookingModalServiceId,
    bookingPrefill,
    closeBookingModal,
    createBooking,
    setView,
    openAuth,
    pushToast,
  } = useApp();

  const [serviceId, setServiceId] = useState<string>('electrician');
  const [subService, setSubService] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [mobile, setMobile] = useState<string>('');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('4821');
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [pinCode, setPinCode] = useState('201014');
  const [address, setAddress] = useState('');
  const [productDetails, setProductDetails] = useState('');
  const [brandName, setBrandName] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[1]);
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);

  const activeService = services.find((s) => s.id === serviceId) ?? services[0];

  useEffect(() => {
    if (!bookingModalServiceId) return;
    const svc = services.find((s) => s.id === bookingModalServiceId) ?? services[0];
    setServiceId(svc.id);
    setSubService(bookingPrefill?.subService ?? svc.subServices[0] ?? '');
    setProblemDescription(bookingPrefill?.description ?? '');
    setPinCode(bookingPrefill?.pinCode ?? currentUser?.pinCode ?? '201014');
    setCustomerName(currentUser?.name ?? '');
    setMobile(currentUser?.phone ?? '');
    setAddress(currentUser?.savedAddresses?.[0]?.address ?? currentUser?.address ?? '');
    setOtpVerified(Boolean(currentUser?.phone));
    setOtpSent(false);
    setOtpInput('');
    setProductDetails('');
    setBrandName('');
    setImagePreview(undefined);
    setError('');
    setConfirmed(null);
  }, [bookingModalServiceId, bookingPrefill, currentUser, services]);

  if (!bookingModalServiceId) return null;

  const pinInfo = pinCodes.find((p) => p.pin === pinCode.trim());
  const matchingTechCount = technicians.filter(
    (t) => t.active && t.skills.includes(serviceId) && t.pinCodes.includes(pinCode.trim())
  ).length;

  const handleSendOtp = () => {
    const digits = mobile.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number before requesting OTP.');
      return;
    }
    const code = String(1000 + Math.floor(Math.random() * 9000));
    setGeneratedOtp(code);
    setOtpSent(true);
    setOtpInput('');
    setError('');
    pushToast(`Demo OTP sent to +91 ${digits.slice(-10)}: ${code}`, 'info');
  };

  const handleVerifyOtp = () => {
    if (otpInput.trim() === generatedOtp || otpInput.trim() === '1234') {
      setOtpVerified(true);
      setError('');
      pushToast('Mobile number verified!');
    } else {
      setError(`Incorrect OTP. Enter ${generatedOtp} (or 1234 for demo).`);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setError('Please choose an image smaller than 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImagePreview(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) return setError('Please enter your full name.');
    if (mobile.replace(/\D/g, '').length < 10) return setError('Enter a valid 10-digit mobile number.');
    if (!otpVerified) return setError('Please verify your mobile number using OTP before booking.');
    if (pinCode.trim().length !== 6) return setError('Please enter a valid 6-digit PIN Code.');
    if (!address.trim()) return setError('Please enter your complete service address.');
    if (!problemDescription.trim()) return setError('Please briefly describe the issue or requirement.');

    setError('');
    const booking = createBooking({
      source: currentUser?.role === 'client' ? 'client' : currentUser?.role === 'oem' ? 'oem' : 'customer',
      userId: currentUser?.id ?? 'guest',
      customerName: customerName.trim(),
      mobile: mobile.replace(/\D/g, '').slice(-10),
      pinCode: pinCode.trim(),
      address: address.trim(),
      serviceId: activeService.id,
      serviceName: activeService.name,
      subService: subService || activeService.subServices[0] || activeService.name,
      productDetails: productDetails.trim() || undefined,
      brandName: brandName.trim() || undefined,
      problemDescription: problemDescription.trim(),
      preferredDate,
      preferredTime,
      imagePreview,
      companyName: currentUser?.companyName,
    });
    setConfirmed(booking);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-onit-black/75 backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto animate-slide-up">
        {/* Header */}
        <div className="bg-onit-black text-white px-5 sm:px-7 py-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-onit-cyan/15 border border-onit-cyan/30 text-onit-cyan flex items-center justify-center shrink-0">
              <ServiceIcon name={activeService.icon} className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-display font-bold">
                {confirmed ? 'Booking Confirmed!' : `Book ${activeService.name}`}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                {confirmed
                  ? `Ticket ID: ${confirmed.id}`
                  : 'Zero upfront booking fee • Transparent quote after on-site inspection'}
              </p>
            </div>
          </div>
          <button
            onClick={closeBookingModal}
            className="p-2 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
            aria-label="Close booking form"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        {confirmed ? (
          <div className="p-6 sm:p-8 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h4 className="text-2xl font-display font-bold text-onit-black">
              Service Request Received
            </h4>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
              A confirmation message has been logged for <strong>+91 {confirmed.mobile}</strong>. No upfront fee is charged.
            </p>

            <div className="mt-6 grid sm:grid-cols-2 gap-3 text-left bg-onit-surface rounded-2xl p-5 border border-slate-200/70">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Booking / Ticket ID</p>
                <p className="text-base font-mono font-bold text-onit-teal mt-0.5">{confirmed.id}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Completion OTP</p>
                <p className="text-base font-mono font-bold text-onit-black mt-0.5">{confirmed.completionOtp}</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Service Selected</p>
                <p className="text-sm font-semibold text-onit-black mt-0.5">
                  {confirmed.serviceName} — {confirmed.subService}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Assigned Technician</p>
                <p className="text-sm font-semibold text-onit-black mt-0.5 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-onit-teal" />
                  {confirmed.technicianName ?? 'Assigning shortly'}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Schedule</p>
                <p className="text-sm font-medium text-slate-700 mt-0.5">
                  {confirmed.preferredDate} • {confirmed.preferredTime}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">Location</p>
                <p className="text-sm font-medium text-slate-700 mt-0.5 truncate">
                  PIN {confirmed.pinCode} • {confirmed.address}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              {currentUser ? (
                <button
                  onClick={() => {
                    closeBookingModal();
                    setView('dashboard');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Track in My Dashboard
                </button>
              ) : (
                <button
                  onClick={() => {
                    closeBookingModal();
                    openAuth('customer', 'login');
                  }}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Login to Track Ticket
                </button>
              )}
              <button
                onClick={closeBookingModal}
                className="px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-sm transition"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-5 max-h-[78vh] overflow-y-auto scrollbar-thin">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
                {error}
              </div>
            )}

            {/* Service & Sub-service */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Service Category *
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => {
                    const next = services.find((s) => s.id === e.target.value);
                    setServiceId(e.target.value);
                    setSubService(next?.subServices[0] ?? '');
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none bg-white"
                >
                  {services.filter((s) => s.active).map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Service Required *
                </label>
                <select
                  value={subService}
                  onChange={(e) => setSubService(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none bg-white"
                >
                  {activeService.subServices.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Name & Mobile + OTP */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Customer Name *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Mobile Number (OTP Verification) *
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      maxLength={10}
                      value={mobile}
                      disabled={otpVerified && Boolean(currentUser)}
                      onChange={(e) => {
                        setMobile(e.target.value.replace(/\D/g, ''));
                        setOtpVerified(false);
                      }}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none disabled:bg-slate-50"
                    />
                  </div>
                  {otpVerified ? (
                    <span className="inline-flex items-center gap-1 px-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="px-3.5 rounded-xl bg-onit-teal hover:bg-onit-tealDark text-white text-xs font-semibold shrink-0 transition"
                    >
                      {otpSent ? 'Resend' : 'Send OTP'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {otpSent && !otpVerified && (
              <div className="p-3.5 rounded-2xl bg-onit-ice border border-onit-teal/20 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 text-xs text-onit-black">
                  <span className="font-semibold">Enter 4-digit OTP</span> sent to +91 {mobile}{' '}
                  <span className="text-onit-teal font-mono">(Demo OTP: {generatedOtp})</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="4-digit"
                    className="w-24 rounded-lg border border-onit-teal/30 px-3 py-1.5 text-sm font-mono text-center bg-white outline-none focus:ring-2 focus:ring-onit-cyan/30"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    className="px-3.5 py-1.5 rounded-lg bg-onit-black text-white text-xs font-semibold hover:bg-onit-teal transition"
                  >
                    Verify
                  </button>
                </div>
              </div>
            )}

            {/* PIN & Address */}
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  PIN Code *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    maxLength={6}
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="e.g. 201014"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm font-mono focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                  />
                </div>
                {pinCode.length === 6 && (
                  <p className="text-[11px] mt-1 font-medium text-onit-teal">
                    {pinInfo ? `${pinInfo.area}, ${pinInfo.city}` : 'Service request zone'} •{' '}
                    {matchingTechCount > 0 ? `${matchingTechCount} pro(s) available` : 'Partner on standby'}
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">Complete Address *</label>
                  {currentUser?.savedAddresses && currentUser.savedAddresses.length > 0 && (
                    <div className="flex gap-1.5">
                      {currentUser.savedAddresses.slice(0, 2).map((a) => (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => {
                            setAddress(a.address);
                            setPinCode(a.pinCode);
                          }}
                          className="text-[11px] px-2 py-0.5 rounded-full bg-onit-ice text-onit-teal font-semibold hover:bg-onit-teal hover:text-white transition"
                        >
                          Use {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Tower, Society, Landmark"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                />
              </div>
            </div>

            {/* Dynamic Product / Brand Fields */}
            {(activeService.needsApplianceDetails || activeService.needsBrand) && (
              <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-onit-surface border border-slate-200/70">
                {activeService.needsApplianceDetails && (
                  <div className={activeService.needsBrand ? '' : 'sm:col-span-2'}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {activeService.extraFieldLabel || 'Product / Appliance Details'}
                    </label>
                    <input
                      type="text"
                      value={productDetails}
                      onChange={(e) => setProductDetails(e.target.value)}
                      placeholder={activeService.extraFieldPlaceholder || 'Model, size, or quantity'}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                    />
                  </div>
                )}
                {activeService.needsBrand && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Brand Name (if applicable)
                    </label>
                    <input
                      type="text"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="e.g., Daikin, Kent, Yale, Hikvision"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Problem Description */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Problem Description *
              </label>
              <textarea
                rows={3}
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                placeholder="Briefly describe the issue or installation requirement..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none resize-none"
              />
            </div>

            {/* Preferred Date & Time */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  <Calendar className="w-3.5 h-3.5 inline mr-1 text-onit-teal" />
                  Preferred Date *
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  <Clock className="w-3.5 h-3.5 inline mr-1 text-onit-teal" />
                  Preferred Time Slot *
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20 outline-none"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Optional Image Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload Issue Photo (Optional)
              </label>
              <div className="flex items-center gap-3">
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-onit-teal/40 bg-onit-ice/50 hover:bg-onit-ice text-onit-teal text-xs font-semibold transition">
                  <ImagePlus className="w-4 h-4" />
                  <span>{imagePreview ? 'Change Photo' : 'Attach Image'}</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {imagePreview && (
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-slate-200">
                    <img src={imagePreview} alt="Upload preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImagePreview(undefined)}
                      className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Pricing Transparency Note — NO ₹99 anywhere! */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Zero Upfront Charge:</span> You do not pay any booking fee online. Our verified technician inspects your requirement and shares a transparent quote for your approval first.
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-display font-bold text-sm sm:text-base shadow-lg transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-onit-cyan" />
              <span>Book Service</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
