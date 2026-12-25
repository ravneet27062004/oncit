import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  HelpCircle,
  MapPin,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  User,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardShell, DashTab, StatusBadge } from '../../components/DashboardShell';

const STEPS = ['Pending', 'Assigned', 'Accepted', 'In Progress', 'Completed'];

export const CustomerDashboard: React.FC = () => {
  const {
    currentUser,
    bookings,
    reviews,
    complaints,
    notifications,
    openBookingModal,
    cancelBooking,
    rescheduleBooking,
    addReview,
    addComplaint,
    updateProfile,
    addSavedAddress,
    removeSavedAddress,
    markNotificationsRead,
  } = useApp();

  const [activeTab, setActiveTab] = useState('bookings');

  // Review form
  const [reviewBookingId, setReviewBookingId] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Complaint form
  const [cmpSubject, setCmpSubject] = useState('');
  const [cmpBookingId, setCmpBookingId] = useState('');
  const [cmpMessage, setCmpMessage] = useState('');

  // Profile form
  const [profName, setProfName] = useState(currentUser?.name ?? '');
  const [profPhone, setProfPhone] = useState(currentUser?.phone ?? '');
  const [profAddress, setProfAddress] = useState(currentUser?.address ?? '');

  // New Address form
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrText, setAddrText] = useState('');
  const [addrPin, setAddrPin] = useState('201014');

  const myBookings = bookings.filter((b) => b.userId === currentUser?.id);
  const activeOrders = myBookings.filter((b) => !['Completed', 'Cancelled'].includes(b.status));
  const completedOrders = myBookings.filter((b) => b.status === 'Completed');
  const cancelledOrders = myBookings.filter((b) => b.status === 'Cancelled');
  const myReviews = reviews.filter((r) => r.userId === currentUser?.id);
  const myComplaints = complaints.filter((c) => c.userId === currentUser?.id);
  const myNotifs = notifications.filter((n) => n.userId === currentUser?.id || n.role === 'customer');
  const unreadNotifs = myNotifs.filter((n) => !n.read).length;

  const tabs: DashTab[] = [
    { id: 'bookings', label: 'My Bookings', icon: ClipboardList, badge: myBookings.length },
    { id: 'active', label: 'Active Orders', icon: Clock, badge: activeOrders.length },
    { id: 'completed', label: 'Completed Orders', icon: CheckCircle2 },
    { id: 'cancelled', label: 'Cancelled Orders', icon: XCircle },
    { id: 'track', label: 'Track Service', icon: MapPin },
    { id: 'reviews', label: 'My Reviews', icon: Star },
    { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
    { id: 'support', label: 'Support & Complaints', icon: HelpCircle },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const renderBookingCards = (list: typeof myBookings) => {
    if (list.length === 0) {
      return (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200">
          <p className="text-slate-500 text-sm">No bookings found in this section yet.</p>
          <button
            onClick={() => openBookingModal()}
            className="mt-4 px-5 py-2.5 rounded-xl bg-onit-black text-white text-sm font-semibold hover:bg-onit-teal transition"
          >
            Book Your First Service
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {list.map((b) => (
          <div
            key={b.id}
            className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-soft flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-onit-teal bg-onit-ice px-2.5 py-0.5 rounded-full">
                  {b.id}
                </span>
                <StatusBadge status={b.status} />
                {b.status !== 'Completed' && b.status !== 'Cancelled' && (
                  <span className="text-[11px] font-mono font-semibold bg-onit-black text-onit-cyan px-2.5 py-0.5 rounded-full">
                    OTP: {b.completionOtp}
                  </span>
                )}
              </div>
              <h3 className="font-display font-bold text-lg text-onit-black">
                {b.serviceName} <span className="text-slate-400 font-normal">/</span>{' '}
                <span className="text-sm font-semibold text-slate-700">{b.subService}</span>
              </h3>
              <p className="text-xs text-slate-600">{b.problemDescription}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-onit-teal" />
                  {b.preferredDate} • {b.preferredTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-onit-teal" />
                  PIN {b.pinCode}
                </span>
                {b.technicianName && (
                  <span className="font-medium text-onit-black">Technician: {b.technicianName}</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                onClick={() =>
                  openBookingModal(b.serviceId, {
                    pinCode: b.pinCode,
                    subService: b.subService,
                    description: `Re-booking of ${b.id}: ${b.problemDescription}`,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-onit-ice hover:bg-onit-teal text-onit-teal hover:text-white text-xs font-bold transition"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Re-book
              </button>
              {b.status === 'Completed' && !b.reviewSubmitted && (
                <button
                  onClick={() => {
                    setReviewBookingId(b.id);
                    setActiveTab('reviews');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition"
                >
                  <Star className="w-3.5 h-3.5" />
                  Rate Service
                </button>
              )}
              {!['Completed', 'Cancelled'].includes(b.status) && (
                <>
                  <button
                    onClick={() => {
                      const d = new Date(b.preferredDate);
                      d.setDate(d.getDate() + 1);
                      rescheduleBooking(b.id, d.toISOString().slice(0, 10), b.preferredTime);
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-onit-teal text-xs font-semibold text-slate-700 transition"
                  >
                    +1 Day
                  </button>
                  <button
                    onClick={() => cancelBooking(b.id, 'Cancelled by customer from dashboard')}
                    className="px-3.5 py-2 rounded-xl border border-red-200 hover:bg-red-50 text-xs font-semibold text-red-600 transition"
                  >
                    Cancel
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <DashboardShell
      portalTitle="Customer Dashboard"
      portalBadge="Customer Portal"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={(id) => {
        setActiveTab(id);
        if (id === 'notifications') markNotificationsRead(currentUser?.id);
      }}
      headerAction={
        <button
          onClick={() => openBookingModal()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          New Service Booking
        </button>
      }
    >
      {/* Top KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Bookings', value: myBookings.length, tone: 'text-onit-black' },
          { label: 'Active Orders', value: activeOrders.length, tone: 'text-onit-teal' },
          { label: 'Completed Jobs', value: completedOrders.length, tone: 'text-emerald-600' },
          { label: 'Saved Addresses', value: currentUser?.savedAddresses?.length ?? 0, tone: 'text-onit-black' },
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-soft">
            <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
            <p className={`font-display font-extrabold text-2xl sm:text-3xl mt-1 ${kpi.tone}`}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {activeTab === 'bookings' && renderBookingCards(myBookings)}
      {activeTab === 'active' && renderBookingCards(activeOrders)}
      {activeTab === 'completed' && renderBookingCards(completedOrders)}
      {activeTab === 'cancelled' && renderBookingCards(cancelledOrders)}

      {activeTab === 'track' && (
        <div className="space-y-5">
          {activeOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 text-sm text-slate-500">
              No active service requests right now. Book a service to track it live!
            </div>
          ) : (
            activeOrders.map((b) => {
              const stepIdx = STEPS.indexOf(b.status);
              return (
                <div key={b.id} className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs font-bold text-onit-teal">{b.id}</span>
                      <h3 className="font-display font-bold text-lg text-onit-black">
                        {b.serviceName} — {b.subService}
                      </h3>
                      <p className="text-xs text-slate-500">
                        Technician: <strong>{b.technicianName ?? 'Assigning soon'}</strong> • Scheduled {b.preferredDate} ({b.preferredTime})
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={b.status} />
                      <p className="text-xs font-mono font-bold text-onit-black mt-1">
                        Job Completion OTP: <span className="text-onit-teal">{b.completionOtp}</span>
                      </p>
                    </div>
                  </div>

                  {/* Horizontal Progress Stepper */}
                  <div className="grid grid-cols-5 gap-2 pt-2">
                    {STEPS.map((step, idx) => {
                      const done = idx <= stepIdx;
                      return (
                        <div key={step} className="text-center">
                          <div
                            className={`h-2 rounded-full mb-2 transition ${
                              done ? 'bg-onit-teal' : 'bg-slate-200'
                            }`}
                          />
                          <p className={`text-[11px] font-semibold ${done ? 'text-onit-black' : 'text-slate-400'}`}>
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const booking = completedOrders.find((b) => b.id === reviewBookingId);
              if (!booking || !reviewText.trim()) return;
              addReview({
                bookingId: booking.id,
                userId: currentUser?.id,
                customerName: currentUser?.name ?? 'Customer',
                rating: reviewRating,
                feedback: reviewText.trim(),
                serviceName: booking.serviceName,
              });
              setReviewText('');
              setReviewBookingId('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-soft space-y-4 h-fit"
          >
            <h3 className="font-display font-bold text-lg text-onit-black">Submit Verified Review</h3>
            {completedOrders.filter((b) => !b.reviewSubmitted).length === 0 ? (
              <p className="text-xs text-slate-500">
                All your completed bookings have been reviewed. Only genuine completed orders are eligible to post reviews.
              </p>
            ) : (
              <>
                <select
                  required
                  value={reviewBookingId}
                  onChange={(e) => setReviewBookingId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
                >
                  <option value="">Select completed booking...</option>
                  {completedOrders
                    .filter((b) => !b.reviewSubmitted)
                    .map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.id} — {b.serviceName}
                      </option>
                    ))}
                </select>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" onClick={() => setReviewRating(n)}>
                      <Star
                        className={`w-7 h-7 ${
                          n <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  rows={3}
                  required
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Share honest feedback..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
                >
                  Submit Review
                </button>
              </>
            )}
          </form>

          <div className="lg:col-span-7 space-y-3">
            {myReviews.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-onit-black">{r.serviceName}</span>
                    <span className="text-xs text-slate-400">{r.date}</span>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
                <div className="flex gap-0.5 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700">{r.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'addresses' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!addrText.trim()) return;
              addSavedAddress(addrLabel, addrText.trim(), addrPin);
              setAddrText('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-soft space-y-4 h-fit"
          >
            <h3 className="font-display font-bold text-lg text-onit-black">Add New Address</h3>
            <input
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Label (Home, Office, Parents)"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={3}
              required
              value={addrText}
              onChange={(e) => setAddrText(e.target.value)}
              placeholder="Complete street, tower, landmark"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm resize-none"
            />
            <input
              maxLength={6}
              value={addrPin}
              onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, ''))}
              placeholder="PIN Code"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-onit-teal text-white font-semibold text-sm hover:bg-onit-tealDark transition"
            >
              Save Address
            </button>
          </form>

          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {(currentUser?.savedAddresses ?? []).map((a) => (
              <div key={a.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-onit-ice text-onit-teal text-xs font-bold">
                      {a.label}
                    </span>
                    <button
                      onClick={() => removeSavedAddress(a.id)}
                      className="text-slate-400 hover:text-red-600"
                      aria-label="Delete address"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 mt-3">{a.address}</p>
                </div>
                <p className="text-xs font-mono text-slate-500">PIN: {a.pinCode}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'support' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cmpSubject.trim() || !cmpMessage.trim()) return;
              addComplaint({
                userId: currentUser?.id ?? 'guest',
                userName: currentUser?.name ?? 'Customer',
                role: 'customer',
                bookingId: cmpBookingId || undefined,
                subject: cmpSubject.trim(),
                message: cmpMessage.trim(),
              });
              setCmpSubject('');
              setCmpMessage('');
              setCmpBookingId('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 space-y-4 h-fit"
          >
            <h3 className="font-display font-bold text-lg text-onit-black">Raise a Complaint / Ticket</h3>
            <select
              value={cmpBookingId}
              onChange={(e) => setCmpBookingId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
            >
              <option value="">General Support (No ticket linked)</option>
              {myBookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} — {b.serviceName}
                </option>
              ))}
            </select>
            <input
              required
              value={cmpSubject}
              onChange={(e) => setCmpSubject(e.target.value)}
              placeholder="Subject"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
            <textarea
              rows={3}
              required
              value={cmpMessage}
              onChange={(e) => setCmpMessage(e.target.value)}
              placeholder="Describe how our team can help..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm resize-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-onit-black text-white font-semibold text-sm hover:bg-onit-teal transition"
            >
              Submit Complaint
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {myComplaints.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-sm text-slate-500">
                No complaints raised. We’re happy to help anytime!
              </div>
            ) : (
              myComplaints.map((c) => (
                <div key={c.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-onit-teal">{c.id}</span>
                    <StatusBadge status={c.status} />
                  </div>
                  <p className="font-bold text-sm text-onit-black">{c.subject}</p>
                  <p className="text-xs text-slate-600">{c.message}</p>
                  {c.resolutionNote && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 p-2 rounded-lg mt-2">
                      Update: {c.resolutionNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="space-y-3">
          {myNotifs.map((n) => (
            <div key={n.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-onit-ice text-onit-teal">
                    {n.channel}
                  </span>
                  <span className="text-xs text-slate-400">{n.createdAt}</span>
                </div>
                <p className="font-bold text-sm text-onit-black mt-1.5">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({ name: profName, phone: profPhone, address: profAddress });
          }}
          className="max-w-xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-soft space-y-4"
        >
          <h3 className="font-display font-bold text-lg text-onit-black">Account Profile</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
            <input
              value={profName}
              onChange={(e) => setProfName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Login ID)</label>
            <input
              disabled
              value={currentUser?.email ?? ''}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
            <input
              value={profPhone}
              onChange={(e) => setProfPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Default Address</label>
            <textarea
              rows={2}
              value={profAddress}
              onChange={(e) => setProfAddress(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm resize-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
          >
            Save Profile Changes
          </button>
        </form>
      )}
    </DashboardShell>
  );
};
