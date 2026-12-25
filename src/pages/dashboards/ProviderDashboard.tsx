import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  HelpCircle,
  ImagePlus,
  KeyRound,
  MapPin,
  ShieldCheck,
  Star,
  User,
  Wallet,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DashboardShell, DashTab, StatusBadge } from '../../components/DashboardShell';

export const ProviderDashboard: React.FC = () => {
  const {
    currentUser,
    technicians,
    bookings,
    services,
    reviews,
    cms,
    updateBookingStatus,
    completeBookingWithOtp,
    updateTechnician,
    pushToast,
  } = useApp();

  const tech =
    technicians.find((t) => t.id === currentUser?.technicianId) ??
    technicians[0];

  const [activeTab, setActiveTab] = useState('jobs');
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [beforeImgs, setBeforeImgs] = useState<Record<string, string>>({});
  const [afterImgs, setAfterImgs] = useState<Record<string, string>>({});
  const [pinInput, setPinInput] = useState(tech?.pinCodes.join(', ') ?? '');
  const [kycName, setKycName] = useState('Trade Skill Certificate');

  const assignedJobs = bookings.filter((b) => b.technicianId === tech?.id);
  const pendingAccept = assignedJobs.filter((b) => b.status === 'Assigned');
  const completedJobs = assignedJobs.filter((b) => b.status === 'Completed');

  const tabs: DashTab[] = [
    { id: 'jobs', label: 'Assigned Jobs', icon: Briefcase, badge: assignedJobs.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length },
    { id: 'alerts', label: 'New Job Requests', icon: Bell, badge: pendingAccept.length },
    { id: 'earnings', label: 'Earnings & Payments', icon: Wallet },
    { id: 'skills', label: 'Skills & PIN Areas', icon: MapPin },
    { id: 'kyc', label: 'KYC Documents', icon: ShieldCheck },
    { id: 'ratings', label: 'Ratings & Reviews', icon: Star },
    { id: 'support', label: 'Support / Help', icon: HelpCircle },
    { id: 'profile', label: 'Personal Profile', icon: User },
  ];

  const handleImagePick = (bookingId: string, kind: 'before' | 'after', file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result);
      if (kind === 'before') {
        setBeforeImgs((prev) => ({ ...prev, [bookingId]: data }));
        updateBookingStatus(bookingId, bookings.find((b) => b.id === bookingId)?.status ?? 'In Progress', {
          beforeImage: data,
        });
      } else {
        setAfterImgs((prev) => ({ ...prev, [bookingId]: data }));
      }
      pushToast(`${kind === 'before' ? 'Before' : 'After'} service photo attached.`);
    };
    reader.readAsDataURL(file);
  };

  return (
    <DashboardShell
      portalTitle={`${tech?.name ?? 'Partner'} — Technician Portal`}
      portalBadge="Service Provider"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerAction={
        <select
          value={tech?.availability ?? 'Available Now'}
          onChange={(e) =>
            updateTechnician(tech.id, {
              availability: e.target.value as typeof tech.availability,
            })
          }
          className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold bg-white text-onit-teal"
        >
          <option>Available Now</option>
          <option>Busy - Next Slot Today</option>
          <option>Off Duty</option>
        </select>
      }
    >
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">New Requests</p>
          <p className="font-display font-extrabold text-2xl text-onit-teal mt-1">{pendingAccept.length}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">Completed Jobs</p>
          <p className="font-display font-extrabold text-2xl text-emerald-600 mt-1">{tech?.completedJobs ?? 0}</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">Partner Rating</p>
          <p className="font-display font-extrabold text-2xl text-amber-500 mt-1">{tech?.rating.toFixed(1)} ★</p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-soft">
          <p className="text-xs font-semibold text-slate-500">Total Earnings</p>
          <p className="font-display font-extrabold text-2xl text-onit-black mt-1">
            ₹{(tech?.earningsTotal ?? 0).toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {(activeTab === 'jobs' || activeTab === 'alerts') && (
        <div className="space-y-4">
          {(activeTab === 'alerts' ? pendingAccept : assignedJobs).length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 text-sm text-slate-500">
              No matching jobs right now. Keep your status set to Available Now to receive new tickets.
            </div>
          ) : (
            (activeTab === 'alerts' ? pendingAccept : assignedJobs).map((b) => (
              <div key={b.id} className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-soft space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-onit-teal bg-onit-ice px-2.5 py-0.5 rounded-full">
                        {b.id}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <h3 className="font-display font-bold text-lg text-onit-black mt-1">
                      {b.serviceName} — {b.subService}
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">{b.problemDescription}</p>
                    <p className="text-xs text-slate-500 mt-2">
                      Customer: <strong>{b.customerName}</strong> • Mobile: <strong>{b.mobile}</strong>
                    </p>
                    <p className="text-xs text-slate-500">
                      Address: {b.address} (PIN <strong>{b.pinCode}</strong>) • {b.preferredDate} ({b.preferredTime})
                    </p>
                  </div>

                  {/* Accept / Reject / Start Controls */}
                  <div className="flex flex-wrap gap-2">
                    {b.status === 'Assigned' && (
                      <>
                        <button
                          onClick={() => updateBookingStatus(b.id, 'Accepted')}
                          className="px-4 py-2 rounded-xl bg-onit-teal hover:bg-onit-tealDark text-white text-xs font-bold transition"
                        >
                          Accept Job
                        </button>
                        <button
                          onClick={() =>
                            updateBookingStatus(b.id, 'Pending', {
                              technicianId: undefined,
                              technicianName: undefined,
                            })
                          }
                          className="px-4 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {b.status === 'Accepted' && (
                      <button
                        onClick={() => updateBookingStatus(b.id, 'In Progress')}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
                      >
                        Start Job
                      </button>
                    )}
                  </div>
                </div>

                {/* Before / After Image Upload & OTP Completion */}
                {(b.status === 'Accepted' || b.status === 'In Progress') && (
                  <div className="pt-4 border-t border-slate-100 grid md:grid-cols-2 gap-4 items-end">
                    <div className="flex flex-wrap gap-3">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 hover:border-onit-teal text-xs font-semibold text-slate-700">
                        <ImagePlus className="w-4 h-4 text-onit-teal" />
                        {(beforeImgs[b.id] || b.beforeImage) ? 'Before Uploaded ✓' : 'Upload Before Photo'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImagePick(b.id, 'before', e.target.files?.[0])} />
                      </label>
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-slate-300 hover:border-onit-teal text-xs font-semibold text-slate-700">
                        <ImagePlus className="w-4 h-4 text-emerald-600" />
                        {(afterImgs[b.id] || b.afterImage) ? 'After Uploaded ✓' : 'Upload After Photo'}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImagePick(b.id, 'after', e.target.files?.[0])} />
                      </label>
                    </div>

                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          maxLength={4}
                          value={otpInputs[b.id] ?? ''}
                          onChange={(e) => setOtpInputs((prev) => ({ ...prev, [b.id]: e.target.value.replace(/\D/g, '') }))}
                          placeholder={`Completion OTP (Demo: ${b.completionOtp})`}
                          className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-xs font-mono"
                        />
                      </div>
                      <button
                        onClick={() => {
                          const res = completeBookingWithOtp(b.id, otpInputs[b.id] ?? '', afterImgs[b.id]);
                          if (!res.ok) pushToast(res.error ?? 'Wrong OTP', 'error');
                        }}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verify & Close
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'earnings' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto shadow-soft">
          <table className="w-full text-sm text-left min-w-[550px]">
            <thead className="bg-onit-surface text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Ticket</th>
                <th className="px-5 py-3.5">Service</th>
                <th className="px-5 py-3.5">Completed Date</th>
                <th className="px-5 py-3.5">Payout</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {completedJobs.map((b) => (
                <tr key={b.id}>
                  <td className="px-5 py-3.5 font-mono font-bold text-onit-teal">{b.id}</td>
                  <td className="px-5 py-3.5">{b.serviceName}</td>
                  <td className="px-5 py-3.5 text-xs text-slate-500">{b.preferredDate}</td>
                  <td className="px-5 py-3.5 font-bold text-emerald-700">₹{b.invoiceAmount ?? 650}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'skills' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft space-y-5 max-w-2xl">
          <div>
            <h3 className="font-display font-bold text-lg text-onit-black mb-2">Active Service Skills</h3>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => {
                const active = tech.skills.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      const next = active
                        ? tech.skills.filter((x) => x !== s.id)
                        : [...tech.skills, s.id];
                      if (next.length === 0) return;
                      updateTechnician(tech.id, { skills: next });
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                      active ? 'bg-onit-teal text-white border-onit-teal' : 'bg-white text-slate-600 border-slate-300'
                    }`}
                  >
                    <Wrench className="w-3 h-3 inline mr-1" />
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <h3 className="font-display font-bold text-lg text-onit-black mb-2">Serviceable PIN Codes</h3>
            <div className="flex gap-2">
              <input
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
              />
              <button
                onClick={() =>
                  updateTechnician(tech.id, {
                    pinCodes: pinInput
                      .split(',')
                      .map((p) => p.trim())
                      .filter((p) => p.length === 6),
                  })
                }
                className="px-5 py-2.5 rounded-xl bg-onit-black text-white text-sm font-semibold"
              >
                Save PINs
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'kyc' && (
        <div className="space-y-4 max-w-2xl">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-500 font-semibold">KYC Verification Status</p>
              <p className="font-display font-bold text-xl text-onit-black mt-0.5">{tech.kycStatus}</p>
            </div>
            <StatusBadge status={tech.kycStatus} />
          </div>
          <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-3">
            <h4 className="font-display font-bold text-sm">Uploaded Documents</h4>
            {tech.kycDocs.map((d, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-onit-surface text-sm">
                <span>{d.name} <span className="text-xs text-slate-400">({d.uploadedAt})</span></span>
                <StatusBadge status={d.status} />
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <input value={kycName} onChange={(e) => setKycName(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
              <button
                onClick={() =>
                  updateTechnician(tech.id, {
                    kycDocs: [
                      ...tech.kycDocs,
                      { name: kycName, uploadedAt: new Date().toISOString().slice(0, 10), status: 'Pending' },
                    ],
                  })
                }
                className="px-4 py-2 rounded-xl bg-onit-teal text-white text-sm font-semibold"
              >
                Upload Doc
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'ratings' && (
        <div className="grid sm:grid-cols-2 gap-4">
          {reviews.filter((r) => r.status === 'Approved').map((r) => (
            <div key={r.id} className="bg-white rounded-2xl p-5 border border-slate-200">
              <div className="flex justify-between mb-1">
                <p className="font-bold text-sm">{r.customerName}</p>
                <span className="text-xs font-bold text-amber-600">{r.rating} ★</span>
              </div>
              <p className="text-xs text-slate-600">{r.feedback}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'support' && (
        <div className="max-w-xl bg-white rounded-3xl p-6 border border-slate-200 space-y-2 text-sm">
          <h3 className="font-display font-bold text-lg mb-2">Partner Helpdesk</h3>
          <p>Office: {cms.officeAddress}</p>
          <p>Helpline: <strong>{cms.phonePrimary}</strong>, <strong>{cms.phoneSecondary}</strong></p>
          <p>Email: <strong className="text-onit-teal">{cms.email}</strong></p>
        </div>
      )}

      {activeTab === 'profile' && (
        <div className="max-w-xl bg-white rounded-3xl p-6 border border-slate-200 space-y-2 text-sm">
          <h3 className="font-display font-bold text-lg mb-2">Technician Profile</h3>
          <p><strong>Name:</strong> {tech.name}</p>
          <p><strong>Email:</strong> {tech.email}</p>
          <p><strong>Experience:</strong> {tech.experienceYears} years</p>
          <p><strong>Bio:</strong> {tech.bio}</p>
        </div>
      )}
    </DashboardShell>
  );
};
