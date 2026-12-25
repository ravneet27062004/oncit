import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  ClipboardList,
  Clock,
  Factory,
  FileText,
  Layers,
  MapPin,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardShell, DashTab, StatusBadge } from '../../components/DashboardShell';

export const OemDashboard: React.FC = () => {
  const {
    currentUser,
    services,
    pinCodes,
    technicians,
    bookings,
    createBooking,
    updateProfile,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('mis');

  // Ticket creation
  const [endUserName, setEndUserName] = useState('');
  const [endUserPhone, setEndUserPhone] = useState('');
  const [endUserPin, setEndUserPin] = useState('201014');
  const [endUserAddr, setEndUserAddr] = useState('');
  const [serviceId, setServiceId] = useState('digital-lock');
  const [modelName, setModelName] = useState('');
  const [warrantyType, setWarrantyType] = useState<'Warranty' | 'Non-Warranty'>('Warranty');
  const [partsUsed, setPartsUsed] = useState('');
  const [desc, setDesc] = useState('');

  // Product category management
  const [newCat, setNewCat] = useState('');

  const oemBookings = bookings.filter((b) => b.source === 'oem' || b.userId === currentUser?.id);
  const warrantyCount = oemBookings.filter((b) => b.warrantyType === 'Warranty').length;
  const nonWarrantyCount = oemBookings.filter((b) => b.warrantyType === 'Non-Warranty').length;
  const avgTat = oemBookings.length
    ? Math.round(oemBookings.reduce((sum, b) => sum + (b.tatHours ?? 18), 0) / oemBookings.length)
    : 0;

  const tabs: DashTab[] = [
    { id: 'mis', label: 'MIS & TAT Reports', icon: BarChart3 },
    { id: 'create', label: 'Generate Ticket', icon: Plus },
    { id: 'tickets', label: 'All OEM Tickets', icon: ClipboardList, badge: oemBookings.length },
    { id: 'warranty', label: 'Warranty / Parts', icon: ShieldCheck },
    { id: 'products', label: 'Product Categories', icon: Layers },
    { id: 'coverage', label: 'PIN Coverage', icon: MapPin },
    { id: 'invoices', label: 'Invoices & Payments', icon: FileText },
    { id: 'profile', label: 'Brand Profile', icon: Factory },
  ];

  const handleCreateOemTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const svc = services.find((s) => s.id === serviceId) ?? services[0];
    createBooking({
      source: 'oem',
      userId: currentUser?.id ?? 'oem-1',
      customerName: endUserName.trim(),
      companyName: currentUser?.companyName,
      brandName: currentUser?.brandName,
      mobile: endUserPhone.replace(/\D/g, '').slice(-10),
      pinCode: endUserPin,
      address: endUserAddr.trim(),
      serviceId: svc.id,
      serviceName: svc.name,
      subService: warrantyType === 'Warranty' ? 'OEM Warranty Inspection' : 'Non-Warranty Paid Repair',
      productDetails: modelName.trim(),
      problemDescription: desc.trim() || `${warrantyType} call logged by ${currentUser?.brandName}.`,
      preferredDate: new Date().toISOString().slice(0, 10),
      preferredTime: '11:00 AM - 02:00 PM',
      warrantyType,
      partsUsed: partsUsed.trim() || undefined,
      tatHours: 24,
    });
    setEndUserName('');
    setEndUserPhone('');
    setEndUserAddr('');
    setModelName('');
    setPartsUsed('');
    setDesc('');
    setActiveTab('tickets');
  };

  return (
    <DashboardShell
      portalTitle={`${currentUser?.brandName || 'OEM'} — ${currentUser?.companyName || 'Manufacturer Portal'}`}
      portalBadge="OEM / Manufacturer"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerAction={
        <button
          onClick={() => setActiveTab('create')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white text-sm font-semibold transition"
        >
          <Plus className="w-4 h-4" />
          New OEM Call
        </button>
      }
    >
      {activeTab === 'mis' && (
        <div className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total OEM Calls', value: oemBookings.length, icon: Activity },
              { label: 'Warranty Calls', value: warrantyCount, icon: ShieldCheck },
              { label: 'Non-Warranty Calls', value: nonWarrantyCount, icon: Layers },
              { label: 'Avg Turnaround (TAT)', value: `${avgTat} hrs`, icon: Clock },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{kpi.label}</p>
                  <p className="font-display font-extrabold text-2xl text-onit-black mt-1">{kpi.value}</p>
                </div>
                <span className="w-10 h-10 rounded-xl bg-onit-ice text-onit-teal flex items-center justify-center">
                  <kpi.icon className="w-5 h-5" />
                </span>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft">
            <h3 className="font-display font-bold text-lg text-onit-black mb-4">TAT Compliance Monitor (SLA: 24 Hours)</h3>
            <div className="space-y-3">
              {oemBookings.map((b) => {
                const hrs = b.tatHours ?? 18;
                const pct = Math.min(100, Math.round((hrs / 24) * 100));
                return (
                  <div key={b.id} className="p-3.5 rounded-2xl bg-onit-surface border border-slate-200/70">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
                      <span className="font-mono font-bold text-onit-teal">{b.id}</span>
                      <span className="font-semibold text-onit-black">{b.productDetails || b.serviceName}</span>
                      <span className="text-emerald-700 font-semibold">{hrs}h / 24h SLA</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-onit-teal rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'create' && (
        <form
          onSubmit={handleCreateOemTicket}
          className="max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-soft space-y-4"
        >
          <h3 className="font-display font-bold text-xl text-onit-black">Generate OEM Service / Installation Ticket</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <input required value={endUserName} onChange={(e) => setEndUserName(e.target.value)} placeholder="End Customer Name *" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <input required maxLength={10} value={endUserPhone} onChange={(e) => setEndUserPhone(e.target.value.replace(/\D/g, ''))} placeholder="Customer Mobile *" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <input maxLength={6} value={endUserPin} onChange={(e) => setEndUserPin(e.target.value.replace(/\D/g, ''))} placeholder="PIN Code" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono" />
            <input required value={endUserAddr} onChange={(e) => setEndUserAddr(e.target.value)} placeholder="Installation / Service Address *" className="sm:col-span-2 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select value={warrantyType} onChange={(e) => setWarrantyType(e.target.value as 'Warranty' | 'Non-Warranty')} className="rounded-xl border border-slate-300 px-3 py-2.5 text-sm bg-white">
              <option value="Warranty">Warranty Call</option>
              <option value="Non-Warranty">Non-Warranty Call</option>
            </select>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <input required value={modelName} onChange={(e) => setModelName(e.target.value)} placeholder="Product Model / Serial *" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
            <input value={partsUsed} onChange={(e) => setPartsUsed(e.target.value)} placeholder="Parts / Material Kit (optional)" className="rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm" />
          </div>
          <textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Defect / installation instructions..." className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm resize-none" />
          <button type="submit" className="px-6 py-3 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition">
            Create & Auto-Assign Ticket
          </button>
        </form>
      )}

      {activeTab === 'tickets' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[780px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ticket</th>
                <th className="px-5 py-3.5">End Customer</th>
                <th className="px-5 py-3.5">Product / Model</th>
                <th className="px-5 py-3.5">Warranty</th>
                <th className="px-5 py-3.5">Technician</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {oemBookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">{b.customerName}</p>
                    <p className="text-xs text-slate-500">PIN {b.pinCode}</p>
                  </td>
                  <td className="px-5 py-3.5">{b.productDetails || b.serviceName}</td>
                  <td className="px-5 py-3.5">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${b.warrantyType === 'Warranty' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {b.warrantyType || 'Warranty'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">{b.technicianName ?? 'Unassigned'}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'warranty' && (
        <div className="space-y-3">
          {oemBookings.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-5 border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs font-bold text-onit-teal">{b.id} • {b.warrantyType || 'Warranty'}</p>
                <p className="font-bold text-onit-black mt-0.5">{b.productDetails || b.serviceName}</p>
                <p className="text-xs text-slate-600">Parts / Material: <strong>{b.partsUsed || 'Standard inspection kit'}</strong></p>
              </div>
              <StatusBadge status={b.status} />
            </div>
          ))}
        </div>
      )}

      {activeTab === 'products' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft space-y-4">
          <div className="flex flex-wrap gap-2">
            {(currentUser?.productCategories ?? []).map((cat) => (
              <span key={cat} className="px-3.5 py-1.5 rounded-full bg-onit-ice text-onit-teal font-semibold text-xs">
                {cat}
              </span>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newCat.trim()) return;
              updateProfile({
                productCategories: [...(currentUser?.productCategories ?? []), newCat.trim()],
              });
              setNewCat('');
              pushToast('Product category added to OEM profile.');
            }}
            className="flex gap-2 max-w-md"
          >
            <input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Add product category (e.g., Geysers)" className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-onit-black text-white text-sm font-semibold">Add</button>
          </form>
        </div>
      )}

      {activeTab === 'coverage' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {pinCodes.map((p) => {
            const count = technicians.filter((t) => t.active && t.pinCodes.includes(p.pin)).length;
            return (
              <div key={p.pin} className="bg-white rounded-2xl p-5 border border-slate-200">
                <p className="font-mono font-bold text-lg text-onit-teal">{p.pin}</p>
                <p className="font-semibold text-sm text-onit-black">{p.area}</p>
                <p className="text-xs text-slate-500">{p.city}, {p.state}</p>
                <p className="mt-2 text-xs font-bold text-emerald-700">{count} certified partner(s)</p>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'invoices' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[600px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ticket</th>
                <th className="px-5 py-3.5">Call Type</th>
                <th className="px-5 py-3.5">Billed Amount</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {oemBookings.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-5 py-3.5">{b.warrantyType || 'Warranty'}</td>
                  <td className="px-5 py-3.5 font-semibold">{b.invoiceAmount ? `₹${b.invoiceAmount}` : 'Under SLA'}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={b.quoteStatus ?? 'Pending Quote'} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-xl bg-white rounded-3xl p-6 border border-slate-200 space-y-2 text-sm">
          <h3 className="font-display font-bold text-lg mb-3">OEM / Brand Profile</h3>
          <p><strong>Company:</strong> {currentUser?.companyName}</p>
          <p><strong>Brand Name:</strong> {currentUser?.brandName}</p>
          <p><strong>GSTIN:</strong> <span className="font-mono">{currentUser?.gstNumber}</span></p>
          <p><strong>Registered Office:</strong> {currentUser?.address}</p>
        </div>
      )}
    </DashboardShell>
  );
};
