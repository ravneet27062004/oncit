import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  ClipboardList,
  FileText,
  HelpCircle,
  MapPin,
  Plus,
  Search,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardShell, DashTab, StatusBadge } from '../../components/DashboardShell';

export const ClientDashboard: React.FC = () => {
  const {
    currentUser,
    services,
    pinCodes,
    technicians,
    bookings,
    complaints,
    createBooking,
    updateProfile,
    addClientSite,
    addComplaint,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('overview');

  // Bulk Request State
  const [bulkSite, setBulkSite] = useState(currentUser?.sites?.[0]?.name ?? '');
  const [bulkServiceId, setBulkServiceId] = useState(services[0]?.id ?? 'electrician');
  const [bulkQty, setBulkQty] = useState(2);
  const [bulkNote, setBulkNote] = useState('');
  const [bulkDate, setBulkDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  });

  // PIN checker
  const [pinCheck, setPinCheck] = useState('201301');

  // Site add
  const [siteName, setSiteName] = useState('');
  const [siteAddress, setSiteAddress] = useState('');
  const [sitePin, setSitePin] = useState('201014');
  const [siteContact, setSiteContact] = useState('');

  // Company profile
  const [compName, setCompName] = useState(currentUser?.companyName ?? '');
  const [gst, setGst] = useState(currentUser?.gstNumber ?? '');

  // Complaint
  const [cmpSub, setCmpSub] = useState('');
  const [cmpMsg, setCmpMsg] = useState('');

  const myBookings = bookings.filter((b) => b.userId === currentUser?.id || b.source === 'client');
  const activeCount = myBookings.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length;
  const totalInvoiced = myBookings.reduce((sum, b) => sum + (b.invoiceAmount ?? 0), 0);
  const myComplaints = complaints.filter((c) => c.userId === currentUser?.id || c.role === 'client');

  const tabs: DashTab[] = [
    { id: 'overview', label: 'Business Overview', icon: BarChart3 },
    { id: 'bulk', label: 'Bulk Service Request', icon: Plus },
    { id: 'orders', label: 'Order & Ticket History', icon: ClipboardList, badge: myBookings.length },
    { id: 'sites', label: 'Sites / Branches', icon: MapPin },
    { id: 'pincodes', label: 'PIN Availability', icon: Search },
    { id: 'invoices', label: 'Invoices & Payments', icon: FileText },
    { id: 'complaints', label: 'Complaints', icon: HelpCircle, badge: myComplaints.length },
    { id: 'profile', label: 'Company Profile', icon: Building2 },
  ];

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const svc = services.find((s) => s.id === bulkServiceId) ?? services[0];
    const siteObj = currentUser?.sites?.find((s) => s.name === bulkSite);
    for (let i = 0; i < Math.min(Math.max(1, bulkQty), 5); i++) {
      createBooking({
        source: 'client',
        userId: currentUser?.id ?? 'client-1',
        customerName: currentUser?.name ?? 'Corporate Client',
        companyName: currentUser?.companyName,
        siteName: siteObj?.name ?? (bulkSite || 'Corporate Site'),
        mobile: currentUser?.phone ?? '9810112233',
        pinCode: siteObj?.pinCode ?? currentUser?.pinCode ?? '201301',
        address: siteObj?.address ?? currentUser?.address ?? 'Corporate Office',
        serviceId: svc.id,
        serviceName: svc.name,
        subService: svc.subServices[0] ?? svc.name,
        problemDescription: `[Bulk #${i + 1}/${bulkQty}] ${bulkNote || 'Scheduled corporate maintenance request'}`,
        preferredDate: bulkDate,
        preferredTime: '10:00 AM - 01:00 PM',
      });
    }
    setBulkNote('');
    pushToast(`${bulkQty} corporate service ticket(s) raised!`);
    setActiveTab('orders');
  };

  const checkedTechs = technicians.filter((t) => t.active && t.pinCodes.includes(pinCheck));
  const checkedArea = pinCodes.find((p) => p.pin === pinCheck);

  return (
    <DashboardShell
      portalTitle={currentUser?.companyName || 'Corporate / B2B Portal'}
      portalBadge="Corporate Client"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerAction={
        <button
          onClick={() => setActiveTab('bulk')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          Raise Bulk Request
        </button>
      }
    >
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total Tickets', value: myBookings.length },
              { label: 'Active Site Jobs', value: activeCount },
              { label: 'Registered Sites', value: currentUser?.sites?.length ?? 0 },
              { label: 'Total Billed / Quoted', value: `₹${totalInvoiced.toLocaleString('en-IN')}` },
            ].map((k) => (
              <div key={k.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
                <p className="text-xs font-semibold text-slate-500">{k.label}</p>
                <p className="font-display font-extrabold text-2xl text-onit-black mt-1">{k.value}</p>
              </div>
            ))}
          </div>

          {/* Simple visual bar summary */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft">
            <h3 className="font-display font-bold text-lg text-onit-black mb-4">Service Utilization by Category</h3>
            <div className="space-y-3">
              {services.slice(0, 6).map((s) => {
                const count = myBookings.filter((b) => b.serviceId === s.id).length;
                const pct = myBookings.length ? Math.round((count / myBookings.length) * 100) : 0;
                return (
                  <div key={s.id} className="flex items-center gap-3">
                    <span className="w-32 text-xs font-semibold text-slate-700 truncate">{s.name}</span>
                    <div className="flex-1 h-3 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full bg-onit-teal rounded-full" style={{ width: `${Math.max(pct, count ? 15 : 4)}%` }} />
                    </div>
                    <span className="w-12 text-right text-xs font-mono text-slate-500">{count} jobs</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bulk' && (
        <form
          onSubmit={handleBulkSubmit}
          className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-soft space-y-4"
        >
          <h3 className="font-display font-bold text-xl text-onit-black">Service Request / Bulk Booking</h3>
          <p className="text-xs text-slate-500">
            Generate up to 5 synchronized tickets in one click for any registered office or retail branch.
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Select Branch / Site</label>
              <select
                value={bulkSite}
                onChange={(e) => setBulkSite(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
              >
                {(currentUser?.sites ?? []).map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name} ({s.pinCode})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service Category</label>
              <select
                value={bulkServiceId}
                onChange={(e) => setBulkServiceId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white"
              >
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Number of Tickets (1–5)</label>
              <input
                type="number"
                min={1}
                max={5}
                value={bulkQty}
                onChange={(e) => setBulkQty(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Preferred Visit Date</label>
              <input
                type="date"
                value={bulkDate}
                onChange={(e) => setBulkDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Scope / Site Instructions</label>
            <textarea
              rows={3}
              required
              value={bulkNote}
              onChange={(e) => setBulkNote(e.target.value)}
              placeholder="Detail units, floor numbers, gate pass requirements..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm resize-none"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
          >
            Generate Bulk Tickets
          </button>
        </form>
      )}

      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[700px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ticket ID</th>
                <th className="px-5 py-3.5">Site / Location</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Technician</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myBookings.map((b) => (
                <tr key={b.id} className="hover:bg-onit-surface/60">
                  <td className="px-5 py-3.5 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-onit-black">{b.siteName ?? b.pinCode}</p>
                    <p className="text-xs text-slate-500 truncate max-w-[200px]">{b.address}</p>
                  </td>
                  <td className="px-5 py-3.5">{b.serviceName}</td>
                  <td className="px-5 py-3.5">{b.technicianName ?? 'Assigning'}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">{b.preferredDate}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'sites' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!siteName.trim() || !siteAddress.trim()) return;
              addClientSite(siteName.trim(), siteAddress.trim(), sitePin, siteContact.trim() || 'Site Manager');
              setSiteName('');
              setSiteAddress('');
              setSiteContact('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 space-y-3 h-fit"
          >
            <h3 className="font-display font-bold text-lg text-onit-black">Add Customer / Branch Site</h3>
            <input required value={siteName} onChange={(e) => setSiteName(e.target.value)} placeholder="Site Name (e.g., Gurgaon Warehouse)" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <input required value={siteAddress} onChange={(e) => setSiteAddress(e.target.value)} placeholder="Full Address" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input maxLength={6} value={sitePin} onChange={(e) => setSitePin(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code" className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono" />
              <input value={siteContact} onChange={(e) => setSiteContact(e.target.value)} placeholder="Contact Person" className="rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-onit-teal text-white font-semibold text-sm hover:bg-onit-tealDark">Add Site</button>
          </form>
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
            {(currentUser?.sites ?? []).map((s) => (
              <div key={s.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-1.5">
                <p className="font-display font-bold text-onit-black">{s.name}</p>
                <p className="text-xs text-slate-600">{s.address}</p>
                <p className="text-xs font-mono text-onit-teal">PIN: {s.pinCode}</p>
                <p className="text-xs text-slate-500">POC: {s.contactPerson}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'pincodes' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft space-y-4">
          <div className="flex flex-wrap gap-3 items-center">
            <input
              maxLength={6}
              value={pinCheck}
              onChange={(e) => setPinCheck(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 6-digit PIN"
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-mono"
            />
            <span className="text-sm text-slate-600">
              {checkedArea ? `${checkedArea.area}, ${checkedArea.city}` : 'Enter a service PIN'} •{' '}
              <strong className="text-onit-teal">{checkedTechs.length} technicians</strong>
            </span>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            {checkedTechs.map((t) => (
              <div key={t.id} className="p-4 rounded-2xl bg-onit-surface border border-slate-200">
                <p className="font-bold text-sm">{t.name}</p>
                <p className="text-xs text-slate-500">{t.rating} ★ • {t.availability}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Invoice / Ticket</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Quote / Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myBookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-5 py-3.5">{b.serviceName}</td>
                  <td className="px-5 py-3.5 font-semibold">
                    {b.invoiceAmount ? `₹${b.invoiceAmount.toLocaleString('en-IN')}` : 'Quote Pending'}
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.quoteStatus ?? 'Pending Quote'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'complaints' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addComplaint({
                userId: currentUser?.id ?? 'client-1',
                userName: currentUser?.name ?? 'Corporate Client',
                role: 'client',
                subject: cmpSub,
                message: cmpMsg,
              });
              setCmpSub('');
              setCmpMsg('');
            }}
            className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 space-y-3 h-fit"
          >
            <h3 className="font-display font-bold text-lg text-onit-black">Log Corporate Complaint</h3>
            <input required value={cmpSub} onChange={(e) => setCmpSub(e.target.value)} placeholder="Subject" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <textarea required rows={3} value={cmpMsg} onChange={(e) => setCmpMsg(e.target.value)} placeholder="Escalation details" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm resize-none" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-onit-black text-white font-semibold text-sm">Submit</button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {myComplaints.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl p-5 border border-slate-200 space-y-1">
                <div className="flex justify-between">
                  <span className="font-mono text-xs font-bold text-onit-teal">{c.id}</span>
                  <StatusBadge status={c.status} />
                </div>
                <p className="font-bold text-sm">{c.subject}</p>
                <p className="text-xs text-slate-600">{c.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'profile' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile({ companyName: compName, gstNumber: gst });
          }}
          className="max-w-xl bg-white rounded-3xl p-6 border border-slate-200 space-y-4"
        >
          <h3 className="font-display font-bold text-lg">Company Profile</h3>
          <input value={compName} onChange={(e) => setCompName(e.target.value)} placeholder="Company Name" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          <input value={gst} onChange={(e) => setGst(e.target.value)} placeholder="GST Number" className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono" />
          <button type="submit" className="px-6 py-2.5 rounded-xl bg-onit-black text-white text-sm font-semibold">Update Profile</button>
        </form>
      )}
    </DashboardShell>
  );
};
