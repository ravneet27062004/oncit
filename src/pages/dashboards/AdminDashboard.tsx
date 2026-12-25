import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Bot,
  Building2,
  ClipboardList,
  Factory,
  FileText,
  Globe,
  MapPin,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Users,
  Video,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardShell, DashTab, StatusBadge } from '../../components/DashboardShell';
import { BookingStatus } from '../../types';

export const AdminDashboard: React.FC = () => {
  const {
    cms,
    services,
    pinCodes,
    technicians,
    users,
    bookings,
    reviews,
    vlogs,
    faqs,
    leads,
    complaints,
    notifications,
    assignTechnician,
    updateBookingStatus,
    cancelBooking,
    saveService,
    deleteService,
    addPinCode,
    deletePinCode,
    updateTechnician,
    moderateReview,
    deleteReview,
    addVlog,
    deleteVlog,
    addFaq,
    deleteFaq,
    updateComplaint,
    updateLeadStatus,
    sendBroadcastNotification,
    updateCMS,
    resetDemoData,
  } = useApp();

  const [activeTab, setActiveTab] = useState('dashboard');

  // New Service
  const [svcName, setSvcName] = useState('');
  const [svcTag, setSvcTag] = useState('');

  // New PIN
  const [newPin, setNewPin] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newCity, setNewCity] = useState('');

  // New Vlog
  const [vTitle, setVTitle] = useState('');
  const [vDesc, setVDesc] = useState('');
  const [vCat, setVCat] = useState<'Service Tips' | 'ONIT Activities' | 'Technician Stories' | 'Customer Awareness' | 'Promotional'>('Service Tips');
  const [vUrl, setVUrl] = useState('');

  // New FAQ
  const [faqQ, setFaqQ] = useState('');
  const [faqKw, setFaqKw] = useState('');
  const [faqA, setFaqA] = useState('');

  // Broadcast notification
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifChannel, setNotifChannel] = useState<'WhatsApp' | 'SMS' | 'Email' | 'In-App'>('WhatsApp');

  // CMS local edit
  const [cmsBanner, setCmsBanner] = useState(cms.announcementBanner);
  const [cmsHero, setCmsHero] = useState(cms.heroHeading);
  const [cmsSub, setCmsSub] = useState(cms.heroSubheading);

  const pendingReviews = reviews.filter((r) => r.status === 'Pending').length;
  const activeJobs = bookings.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length;
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.invoiceAmount ?? 0), 0);

  const tabs: DashTab[] = [
    { id: 'dashboard', label: 'Overview', icon: BarChart3 },
    { id: 'bookings', label: 'Bookings / Tickets', icon: ClipboardList, badge: bookings.length },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'clients', label: 'B2B Clients', icon: Building2 },
    { id: 'oems', label: 'OEMs', icon: Factory },
    { id: 'providers', label: 'Service Providers', icon: Wrench },
    { id: 'services', label: 'Services CRUD', icon: Plus },
    { id: 'pincodes', label: 'PIN Codes', icon: MapPin },
    { id: 'ratings', label: 'Ratings Approval', icon: Star, badge: pendingReviews },
    { id: 'vlogs', label: 'ONIT Vlogs CMS', icon: Video },
    { id: 'chatbot', label: 'Chatbot Knowledge', icon: Bot },
    { id: 'payments', label: 'Payments & Invoices', icon: FileText },
    { id: 'reports', label: 'Leads & Complaints', icon: FileText, badge: leads.filter((l) => l.status === 'New').length },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'cms', label: 'Website CMS', icon: Globe },
  ];

  return (
    <DashboardShell
      portalTitle="Super Admin Control Center"
      portalBadge="Super Admin (RBAC)"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerAction={
        <button
          onClick={resetDemoData}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 hover:border-red-400 hover:text-red-600 text-xs font-semibold text-slate-600 transition"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Demo Data
        </button>
      }
    >
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Bookings', value: bookings.length },
              { label: 'Active Jobs', value: activeJobs },
              { label: 'Billed / Quoted Volume', value: `₹${totalRevenue.toLocaleString('en-IN')}` },
              { label: 'Pending Reviews', value: pendingReviews },
            ].map((k) => (
              <div key={k.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
                <p className="text-xs font-semibold text-slate-500">{k.label}</p>
                <p className="font-display font-extrabold text-2xl sm:text-3xl text-onit-black mt-1">{k.value}</p>
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-onit-black text-white rounded-3xl p-6">
              <p className="text-xs uppercase text-onit-cyan font-bold">Ecosystem Users</p>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span>Customers</span><strong>{users.filter((u) => u.role === 'customer').length}</strong></div>
                <div className="flex justify-between"><span>B2B Clients</span><strong>{users.filter((u) => u.role === 'client').length}</strong></div>
                <div className="flex justify-between"><span>OEM Brands</span><strong>{users.filter((u) => u.role === 'oem').length}</strong></div>
                <div className="flex justify-between"><span>Technicians</span><strong>{technicians.length}</strong></div>
              </div>
            </div>
            <div className="md:col-span-2 bg-white rounded-3xl p-6 border border-slate-200 shadow-soft">
              <h3 className="font-display font-bold text-lg mb-4">Quick Admin Actions</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  { label: 'Assign Tickets', tab: 'bookings' },
                  { label: 'Approve Reviews', tab: 'ratings' },
                  { label: 'Publish Vlog', tab: 'vlogs' },
                  { label: 'Manage Services', tab: 'services' },
                  { label: 'Update Website CMS', tab: 'cms' },
                  { label: 'Send Alerts', tab: 'notifications' },
                ].map((a) => (
                  <button
                    key={a.tab}
                    onClick={() => setActiveTab(a.tab)}
                    className="p-3.5 rounded-2xl bg-onit-surface hover:bg-onit-ice border border-slate-200 hover:border-onit-teal/40 text-sm font-semibold text-onit-black transition text-left"
                  >
                    {a.label} →
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[900px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3.5">Ticket</th>
                <th className="px-4 py-3.5">Customer / Source</th>
                <th className="px-4 py-3.5">Service</th>
                <th className="px-4 py-3.5">Assign Tech</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{b.customerName}</p>
                    <p className="text-[11px] uppercase text-slate-400">{b.source} • PIN {b.pinCode}</p>
                  </td>
                  <td className="px-4 py-3">{b.serviceName}</td>
                  <td className="px-4 py-3">
                    <select
                      value={b.technicianId ?? ''}
                      onChange={(e) => assignTechnician(b.id, e.target.value)}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                    >
                      <option value="">Unassigned</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={b.status}
                      onChange={(e) => updateBookingStatus(b.id, e.target.value as BookingStatus)}
                      className="rounded-lg border border-slate-300 px-2 py-1 text-xs bg-white"
                    >
                      {['Pending', 'Assigned', 'Accepted', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
                        <option key={st}>{st}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    {b.status !== 'Cancelled' && (
                      <button
                        onClick={() => cancelBooking(b.id, 'Cancelled by Super Admin')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(activeTab === 'customers' || activeTab === 'clients' || activeTab === 'oems') && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email / Phone</th>
                <th className="px-5 py-3.5">Company / PIN</th>
                <th className="px-5 py-3.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users
                .filter(
                  (u) =>
                    (activeTab === 'customers' && u.role === 'customer') ||
                    (activeTab === 'clients' && u.role === 'client') ||
                    (activeTab === 'oems' && u.role === 'oem')
                )
                .map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-3.5 font-semibold">{u.name}</td>
                    <td className="px-5 py-3.5 text-xs">{u.email}<br />{u.phone}</td>
                    <td className="px-5 py-3.5 text-xs">{u.companyName || `PIN ${u.pinCode}`}</td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">{u.createdAt}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'providers' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[700px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Technician</th>
                <th className="px-5 py-3.5">Skills</th>
                <th className="px-5 py-3.5">PINs</th>
                <th className="px-5 py-3.5">KYC Status</th>
                <th className="px-5 py-3.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {technicians.map((t) => (
                <tr key={t.id}>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.rating} ★ • {t.completedJobs} jobs</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs">{t.skills.join(', ')}</td>
                  <td className="px-5 py-3.5 text-xs font-mono">{t.pinCodes.join(', ')}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={t.kycStatus} /></td>
                  <td className="px-5 py-3.5 flex gap-2">
                    <button onClick={() => updateTechnician(t.id, { kycStatus: 'Verified' })} className="text-xs font-bold text-emerald-700 hover:underline">Verify</button>
                    <button onClick={() => updateTechnician(t.id, { kycStatus: 'Rejected' })} className="text-xs font-bold text-red-600 hover:underline">Reject</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!svcName.trim()) return;
              saveService({
                id: svcName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                name: svcName.trim(),
                tagline: svcTag.trim() || 'Professional service & transparent quote',
                description: svcTag.trim() || 'Verified ONIT specialist visit with quote on inspection.',
                icon: 'Wrench',
                image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80',
                subServices: ['Standard Inspection & Service', 'Installation', 'Repair'],
                needsApplianceDetails: true,
                needsBrand: true,
                turnaround: 'Same-day visit',
                active: true,
              });
              setSvcName('');
              setSvcTag('');
            }}
            className="bg-white rounded-3xl p-5 border border-slate-200 flex flex-col sm:flex-row gap-3"
          >
            <input required value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="New Service Name (e.g., Pest Control)" className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <input value={svcTag} onChange={(e) => setSvcTag(e.target.value)} placeholder="Short tagline" className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-onit-black text-white text-sm font-semibold">Add Service</button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm">{s.name}</p>
                  <p className="text-xs text-slate-500">{s.subServices.length} sub-services</p>
                </div>
                <button onClick={() => deleteService(s.id)} className="p-2 text-slate-400 hover:text-red-600" aria-label="Delete service">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pincodes' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newPin.length !== 6) return;
              addPinCode({ pin: newPin, area: newArea, city: newCity, state: 'UP', active: true });
              setNewPin('');
              setNewArea('');
              setNewCity('');
            }}
            className="bg-white rounded-3xl p-5 border border-slate-200 grid sm:grid-cols-4 gap-3"
          >
            <input required maxLength={6} value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))} placeholder="6-digit PIN" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono" />
            <input required value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="Area / Locality" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required value={newCity} onChange={(e) => setNewCity(e.target.value)} placeholder="City" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-xl bg-onit-teal text-white font-semibold text-sm py-2">Add PIN</button>
          </form>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pinCodes.map((p) => (
              <div key={p.pin} className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between">
                <div>
                  <p className="font-mono font-bold text-onit-teal">{p.pin}</p>
                  <p className="text-xs text-slate-600">{p.area}, {p.city}</p>
                </div>
                <button onClick={() => deletePinCode(p.pin)} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'ratings' && (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-sm">{r.customerName}</span>
                  <span className="text-xs text-amber-600 font-bold">{r.rating} ★</span>
                  <span className="text-xs text-onit-teal font-semibold">{r.serviceName}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="text-xs text-slate-600">{r.feedback}</p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button onClick={() => moderateReview(r.id, 'Approved')} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-bold">Approve</button>
                <button onClick={() => moderateReview(r.id, 'Rejected')} className="px-3 py-1.5 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">Reject</button>
                <button onClick={() => deleteReview(r.id)} className="p-1.5 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'vlogs' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addVlog({
                title: vTitle,
                description: vDesc,
                category: vCat,
                youtubeUrl: vUrl || undefined,
                thumbnail: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=900&q=80',
                duration: '03:30',
                publishedAt: new Date().toISOString().slice(0, 10),
              });
              setVTitle('');
              setVDesc('');
              setVUrl('');
            }}
            className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3"
          >
            <h3 className="font-display font-bold text-lg">Publish New ONIT Vlog</h3>
            <div className="grid sm:grid-cols-2 gap-3">
              <input required value={vTitle} onChange={(e) => setVTitle(e.target.value)} placeholder="Video Title" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <select value={vCat} onChange={(e) => setVCat(e.target.value as typeof vCat)} className="rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
                <option>Service Tips</option>
                <option>ONIT Activities</option>
                <option>Technician Stories</option>
                <option>Customer Awareness</option>
                <option>Promotional</option>
              </select>
            </div>
            <input value={vUrl} onChange={(e) => setVUrl(e.target.value)} placeholder="YouTube Video URL (optional)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <textarea required rows={2} value={vDesc} onChange={(e) => setVDesc(e.target.value)} placeholder="Short video description" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm resize-none" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-onit-black text-white text-sm font-semibold">Publish to Homepage</button>
          </form>

          <div className="grid sm:grid-cols-2 gap-4">
            {vlogs.map((v) => (
              <div key={v.id} className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{v.title}</p>
                  <p className="text-xs text-onit-teal">{v.category} • {v.publishedAt}</p>
                </div>
                <button onClick={() => deleteVlog(v.id)} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'chatbot' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addFaq({
                question: faqQ,
                keywords: faqKw.split(',').map((k) => k.trim()).filter(Boolean),
                answer: faqA,
              });
              setFaqQ('');
              setFaqKw('');
              setFaqA('');
            }}
            className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3"
          >
            <h3 className="font-display font-bold text-lg">Add AI Chatbot Knowledge Entry</h3>
            <input required value={faqQ} onChange={(e) => setFaqQ(e.target.value)} placeholder="Question" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required value={faqKw} onChange={(e) => setFaqKw(e.target.value)} placeholder="Trigger Keywords (comma-separated, e.g., warranty, refund)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <textarea required rows={2} value={faqA} onChange={(e) => setFaqA(e.target.value)} placeholder="Bot response" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm resize-none" />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-onit-teal text-white text-sm font-semibold">Add FAQ</button>
          </form>

          <div className="space-y-3">
            {faqs.map((f) => (
              <div key={f.id} className="bg-white rounded-2xl p-4 border border-slate-200 flex items-start justify-between gap-4">
                <div>
                  <p className="font-bold text-sm">{f.question}</p>
                  <p className="text-xs text-slate-600 mt-1">{f.answer}</p>
                  <p className="text-[11px] font-mono text-onit-teal mt-1">Keywords: {f.keywords.join(', ')}</p>
                </div>
                <button onClick={() => deleteFaq(f.id)} className="text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ticket</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Payment Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-5 py-3.5">{b.customerName}</td>
                  <td className="px-5 py-3.5 font-semibold">{b.invoiceAmount ? `₹${b.invoiceAmount}` : 'Quote Pending'}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.quoteStatus ?? 'Pending Quote'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg">Website Leads & Inquiries</h3>
            {leads.map((l) => (
              <div key={l.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm">{l.name} <span className="text-xs font-normal text-slate-500">({l.type})</span></span>
                  <select
                    value={l.status}
                    onChange={(e) => updateLeadStatus(l.id, e.target.value as typeof l.status)}
                    className="rounded-lg border border-slate-300 px-2 py-1 text-[11px]"
                  >
                    <option>New</option>
                    <option>Contacted</option>
                    <option>Closed</option>
                  </select>
                </div>
                <p className="text-xs text-slate-600">{l.message}</p>
                <p className="text-[11px] font-mono text-onit-teal">{l.phone} • {l.email}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3">
            <h3 className="font-display font-bold text-lg">Complaints & Escalations</h3>
            {complaints.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-4 border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-onit-teal">{c.id}</span>
                  <button
                    onClick={() => updateComplaint(c.id, { status: 'Resolved', resolutionNote: 'Resolved by Super Admin desk.' })}
                    className="text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Mark Resolved
                  </button>
                </div>
                <p className="font-bold text-sm">{c.subject}</p>
                <p className="text-xs text-slate-600">{c.message}</p>
                <StatusBadge status={c.status} />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendBroadcastNotification(notifTitle, notifMsg, notifChannel);
              setNotifTitle('');
              setNotifMsg('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 space-y-3 h-fit"
          >
            <h3 className="font-display font-bold text-lg">Send SMS / Email / WhatsApp Alert</h3>
            <select value={notifChannel} onChange={(e) => setNotifChannel(e.target.value as typeof notifChannel)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
              <option>WhatsApp</option>
              <option>SMS</option>
              <option>Email</option>
              <option>In-App</option>
            </select>
            <input required value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} placeholder="Alert Title" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <textarea required rows={3} value={notifMsg} onChange={(e) => setNotifMsg(e.target.value)} placeholder="Message content" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm resize-none" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-onit-black text-white font-semibold text-sm">Send Broadcast</button>
          </form>

          <div className="lg:col-span-7 space-y-2.5">
            {notifications.slice(0, 12).map((n) => (
              <div key={n.id} className="bg-white rounded-2xl p-4 border border-slate-200 text-xs">
                <div className="flex justify-between mb-1">
                  <span className="font-bold text-onit-teal">{n.channel} • {n.title}</span>
                  <span className="text-slate-400">{n.createdAt}</span>
                </div>
                <p className="text-slate-600">{n.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'cms' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCMS({
              announcementBanner: cmsBanner,
              heroHeading: cmsHero,
              heroSubheading: cmsSub,
            });
          }}
          className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 space-y-4"
        >
          <h3 className="font-display font-bold text-lg">Live Website Content (CMS)</h3>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Top Announcement Banner</label>
            <input value={cmsBanner} onChange={(e) => setCmsBanner(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Homepage Main Heading</label>
            <input value={cmsHero} onChange={(e) => setCmsHero(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Homepage Subheading</label>
            <textarea rows={3} value={cmsSub} onChange={(e) => setCmsSub(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm resize-none" />
          </div>
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition">
            Save & Publish Live
          </button>
        </form>
      )}
    </DashboardShell>
  );
};
