import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Factory,
  KeyRound,
  Lock,
  Mail,
  Shield,
  Smartphone,
  Sparkles,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { BrandLogo } from '../components/BrandLogo';

const PORTALS: {
  role: UserRole;
  title: string;
  subtitle: string;
  demoEmail: string;
  demoPass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    role: 'customer',
    title: 'Customer',
    subtitle: 'Individuals booking home & other services',
    demoEmail: 'priya@example.com',
    demoPass: 'password123',
    icon: Users,
  },
  {
    role: 'client',
    title: 'Client (B2B)',
    subtitle: 'Corporate clients, distributors & dealers',
    demoEmail: 'client@apexoffices.in',
    demoPass: 'password123',
    icon: Building2,
  },
  {
    role: 'oem',
    title: 'OEM & Manufacturers',
    subtitle: 'Installation, repair & after-sales support',
    demoEmail: 'service@novahome.in',
    demoPass: 'password123',
    icon: Factory,
  },
  {
    role: 'provider',
    title: 'Service Provider',
    subtitle: 'Technicians, freelancers & service partners',
    demoEmail: 'rajesh.tech@onit.services',
    demoPass: 'password123',
    icon: Wrench,
  },
];

export const AuthPage: React.FC = () => {
  const {
    authPreferredRole,
    setAuthPreferredRole,
    authInitialMode,
    services,
    setView,
    login,
    loginOtpDemo,
    demoLogin,
    register,
    pushToast,
  } = useApp();

  const [role, setRole] = useState<UserRole>(authPreferredRole);
  const [mode, setMode] = useState<'login' | 'signup'>(authInitialMode);
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>('password');

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // OTP Login fields
  const [otpPhone, setOtpPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('4821');

  // Signup fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('201014');
  const [companyName, setCompanyName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [brandName, setBrandName] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['electrician']);
  const [servicePins, setServicePins] = useState('201014, 201010');

  const [error, setError] = useState('');

  useEffect(() => {
    setRole(authPreferredRole);
    setMode(authInitialMode);
    if (authPreferredRole === 'admin') setMode('login');
    setError('');
  }, [authPreferredRole, authInitialMode]);

  const activePortal =
    PORTALS.find((p) => p.role === role) ??
    {
      role: 'admin' as UserRole,
      title: 'Super Admin',
      subtitle: 'Centralized platform management & RBAC',
      demoEmail: 'admin@onit.services',
      demoPass: 'admin123',
      icon: Shield,
    };

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    setAuthPreferredRole(nextRole);
    if (nextRole === 'admin') setMode('login');
    setLoginMethod('password');
    setError('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (loginMethod === 'otp') {
      if (!otpSent) {
        if (otpPhone.replace(/\D/g, '').length < 10) {
          return setError('Enter a valid 10-digit mobile number.');
        }
        const code = String(1000 + Math.floor(Math.random() * 9000));
        setGeneratedOtp(code);
        setOtpSent(true);
        pushToast(`Demo OTP sent to +91 ${otpPhone.slice(-10)}: ${code}`, 'info');
        return;
      }
      if (otpCode.trim() !== generatedOtp && otpCode.trim() !== '1234') {
        return setError(`Invalid OTP. Enter ${generatedOtp} (or 1234 for demo).`);
      }
      const res = loginOtpDemo(otpPhone, role);
      if (!res.ok) setError(res.error ?? 'OTP login failed.');
      return;
    }

    const res = login(identifier, password, role);
    if (!res.ok) setError(res.error ?? 'Unable to sign in.');
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || phone.replace(/\D/g, '').length < 10 || signupPass.length < 6) {
      return setError('Please fill name, valid email, 10-digit mobile, and password (min 6 chars).');
    }
    const res = register({
      role,
      name: name.trim(),
      email: email.trim(),
      phone: phone.replace(/\D/g, '').slice(-10),
      password: signupPass,
      address: address.trim() || 'Indirapuram, Ghaziabad',
      pinCode: pinCode.trim() || '201014',
      companyName: companyName.trim() || undefined,
      gstNumber: gstNumber.trim() || undefined,
      brandName: brandName.trim() || undefined,
      productCategories: role === 'oem' ? ['RO Services', 'Kitchen Appliances'] : undefined,
      skills: role === 'provider' ? selectedSkills : undefined,
      pinCodes:
        role === 'provider'
          ? servicePins
              .split(',')
              .map((s) => s.trim())
              .filter((s) => s.length === 6)
          : undefined,
    });
    if (!res.ok) setError(res.error ?? 'Could not create account.');
  };

  const toggleSkill = (sid: string) => {
    setSelectedSkills((prev) =>
      prev.includes(sid) ? (prev.length > 1 ? prev.filter((x) => x !== sid) : prev) : [...prev, sid]
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-onit-surface py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => setView('home')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-onit-teal mb-6 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Homepage
        </button>

        {/* 4 Clearly Visible Login Options Header */}
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-onit-teal mb-1">
            Choose Your Portal
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {PORTALS.map((p) => {
              const active = role === p.role;
              return (
                <button
                  key={p.role}
                  onClick={() => handleRoleSwitch(p.role)}
                  className={`text-left p-4 rounded-2xl border-2 transition-all ${
                    active
                      ? 'bg-onit-black text-white border-onit-cyan shadow-lg'
                      : 'bg-white text-onit-black border-slate-200 hover:border-onit-teal/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                        active ? 'bg-onit-cyan text-onit-black' : 'bg-onit-ice text-onit-teal'
                      }`}
                    >
                      <p.icon className="w-4 h-4" />
                    </span>
                    {active && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-onit-cyan/20 text-onit-cyan">
                        Selected
                      </span>
                    )}
                  </div>
                  <p className="font-display font-bold text-sm">{p.title}</p>
                  <p className={`text-[11px] mt-0.5 ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                    {p.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Split Auth Card */}
        <div className="grid lg:grid-cols-12 rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-card">
          {/* Left Branding Panel */}
          <div className="lg:col-span-5 bg-onit-black text-white p-8 sm:p-10 bg-grid-dark flex flex-col justify-between relative">
            <div className="pointer-events-none absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-onit-cyan/20 blur-3xl" />
            <div className="relative z-10">
              <BrandLogo variant="dark-bg" size="md" />
              <div className="mt-8 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-onit-cyan text-xs font-semibold">
                <activePortal.icon className="w-3.5 h-3.5" />
                {activePortal.title} Portal
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl mt-4 leading-tight">
                {role === 'customer' && 'Track bookings, save addresses & re-book effortlessly.'}
                {role === 'client' && 'Manage multi-site corporate requests & invoices in one view.'}
                {role === 'oem' && 'Streamline warranty calls, bulk tickets & TAT reporting.'}
                {role === 'provider' && 'Accept nearby jobs, verify OTP & grow your verified profile.'}
                {role === 'admin' && 'Centralized command center for all ONIT operations.'}
              </h2>

              <ul className="mt-6 space-y-2.5 text-xs sm:text-sm text-slate-300">
                {[
                  'Role-based secure dashboard access',
                  'Real-time ticket & technician status sync',
                  'Zero upfront ₹ booking charges anywhere',
                  'Instant OTP verification & privacy protection',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-onit-cyan shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative z-10 mt-8 pt-6 border-t border-white/10 space-y-3">
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 text-xs">
                <p className="font-semibold text-onit-cyan mb-1">Demo Credentials ({activePortal.title})</p>
                <p className="font-mono text-slate-200">{activePortal.demoEmail}</p>
                <p className="font-mono text-slate-400">Password: {activePortal.demoPass}</p>
                <button
                  type="button"
                  onClick={() => demoLogin(role)}
                  className="mt-3 w-full py-2 rounded-xl bg-onit-cyan hover:bg-cyan-400 text-onit-black font-bold text-xs transition inline-flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  One-Click Demo {activePortal.title} Login
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleRoleSwitch(role === 'admin' ? 'customer' : 'admin')}
                className="text-xs text-slate-400 hover:text-onit-cyan flex items-center gap-1.5 transition"
              >
                <Shield className="w-3.5 h-3.5" />
                {role === 'admin' ? 'Switch back to Customer Portal' : 'Staff? Open Super Admin Login'}
              </button>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="font-display font-bold text-2xl text-onit-black">
                  {mode === 'login' ? `${activePortal.title} Sign In` : `Create ${activePortal.title} Account`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{activePortal.subtitle}</p>
              </div>

              {role !== 'admin' && (
                <div className="inline-flex p-1 rounded-xl bg-onit-surface border border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                      mode === 'login' ? 'bg-onit-black text-white shadow-sm' : 'text-slate-600 hover:text-onit-black'
                    }`}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                      mode === 'signup' ? 'bg-onit-black text-white shadow-sm' : 'text-slate-600 hover:text-onit-black'
                    }`}
                  >
                    Sign Up
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm font-medium">
                {error}
              </div>
            )}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {role === 'customer' && (
                  <div className="flex gap-2 border-b border-slate-100 pb-3">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('password');
                        setError('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        loginMethod === 'password'
                          ? 'bg-onit-ice text-onit-teal'
                          : 'text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Email / Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginMethod('otp');
                        setError('');
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                        loginMethod === 'otp'
                          ? 'bg-onit-ice text-onit-teal'
                          : 'text-slate-500 hover:bg-slate-50'
                      }`}
                    >
                      Mobile OTP Login
                    </button>
                  </div>
                )}

                {loginMethod === 'otp' && role === 'customer' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Registered Mobile Number
                      </label>
                      <div className="relative">
                        <Smartphone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="tel"
                          maxLength={10}
                          required
                          value={otpPhone}
                          onChange={(e) => setOtpPhone(e.target.value.replace(/\D/g, ''))}
                          placeholder="10-digit mobile number"
                          className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                        />
                      </div>
                    </div>
                    {otpSent && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Enter OTP <span className="text-onit-teal font-mono">(Demo: {generatedOtp})</span>
                        </label>
                        <div className="relative">
                          <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                          <input
                            type="text"
                            maxLength={4}
                            required
                            value={otpCode}
                            onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                            placeholder="4-digit OTP"
                            className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm font-mono outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                          />
                        </div>
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-display font-bold text-sm transition"
                    >
                      {otpSent ? 'Verify OTP & Sign In' : 'Send OTP'}
                    </button>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Email Address or Mobile Number
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder={activePortal.demoEmail}
                          className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-3 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type={showPass ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-3 text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPass((s) => !s)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-onit-black"
                        >
                          {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-display font-bold text-sm transition"
                    >
                      Sign In to {activePortal.title} Dashboard
                    </button>
                  </>
                )}

                {role !== 'admin' && (
                  <p className="text-center text-xs text-slate-500 pt-2">
                    New to ONIT {activePortal.title}?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('signup')}
                      className="font-bold text-onit-teal hover:underline"
                    >
                      Create an account
                    </button>
                  </p>
                )}
              </form>
            ) : (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm outline-none focus:border-onit-teal"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                    <input
                      required
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
                    <input
                      required
                      type="password"
                      value={signupPass}
                      onChange={(e) => setSignupPass(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-onit-teal"
                    />
                  </div>
                </div>

                {(role === 'client' || role === 'oem') && (
                  <div className="grid sm:grid-cols-2 gap-3.5 p-3.5 rounded-2xl bg-onit-surface border border-slate-200/80">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name *</label>
                      <input
                        required
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="e.g., Acme Corp Pvt. Ltd."
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-onit-teal"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {role === 'oem' ? 'Brand Name *' : 'GST Number (Optional)'}
                      </label>
                      <input
                        value={role === 'oem' ? brandName : gstNumber}
                        onChange={(e) =>
                          role === 'oem' ? setBrandName(e.target.value) : setGstNumber(e.target.value)
                        }
                        placeholder={role === 'oem' ? 'e.g., NovaHome' : '09AAAAA0000A1Z5'}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white outline-none focus:border-onit-teal"
                      />
                    </div>
                  </div>
                )}

                {role === 'provider' && (
                  <div className="space-y-3 p-3.5 rounded-2xl bg-onit-surface border border-slate-200/80">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Select Your Service Skills *
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {services.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => toggleSkill(s.id)}
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition ${
                              selectedSkills.includes(s.id)
                                ? 'bg-onit-teal text-white border-onit-teal'
                                : 'bg-white text-slate-600 border-slate-300 hover:border-onit-teal'
                            }`}
                          >
                            {s.name}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Serviceable PIN Codes (comma-separated)
                      </label>
                      <input
                        value={servicePins}
                        onChange={(e) => setServicePins(e.target.value)}
                        placeholder="201014, 201010, 201301"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono bg-white outline-none focus:border-onit-teal"
                      />
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">PIN Code</label>
                    <input
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-mono outline-none focus:border-onit-teal"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Address / Locality</label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Complete address"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-onit-teal"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-onit-teal hover:bg-onit-tealDark text-white font-display font-bold text-sm transition"
                >
                  Create {activePortal.title} Account & Open Dashboard
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
