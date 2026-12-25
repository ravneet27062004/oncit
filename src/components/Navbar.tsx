import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  QrCode,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

const ROLE_LABEL: Record<string, string> = {
  customer: 'Customer',
  client: 'Corporate Client',
  oem: 'OEM / Manufacturer',
  provider: 'Service Provider',
  admin: 'Super Admin',
};

export const Navbar: React.FC = () => {
  const {
    cms,
    currentUser,
    view,
    setView,
    openAuth,
    setQrModalOpen,
    logout,
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { label: 'Home', href: '#home' },
    { label: 'Our Services', href: '#services' },
    { label: 'About Us', href: '#about' },
    { label: 'Customer Reviews', href: '#reviews' },
    { label: 'ONIT Vlogs', href: '#vlogs' },
    { label: 'Contact Us', href: '#contact' },
  ];

  const handleNavClick = (href: string) => {
    setMobileOpen(false);
    if (view !== 'home') {
      setView('home');
      setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      const el = document.querySelector(href);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {cms.showAnnouncement && view === 'home' && (
        <div className="bg-onit-teal text-white text-xs sm:text-sm py-2 px-4 text-center font-medium">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-cyan-200" />
            <span>{cms.announcementBanner}</span>
          </span>
        </div>
      )}

      <nav className="bg-onit-black/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <button
            onClick={() => {
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 focus:outline-none shrink-0"
            aria-label="ONIT Services Home"
          >
            <BrandLogo variant="dark-bg" size="sm" />
          </button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-200 hover:text-onit-cyan hover:bg-white/5 transition"
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => setQrModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-onit-cyan border border-onit-cyan/30 hover:bg-onit-cyan/10 transition"
            >
              <QrCode className="w-4 h-4" />
              <span>Scan QR</span>
            </button>

            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium transition"
                >
                  <span className="w-6 h-6 rounded-full bg-onit-cyan text-onit-black flex items-center justify-center text-xs font-bold">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[120px] truncate">{currentUser.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
                </button>

                {menuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-20 text-onit-black">
                      <div className="px-4 py-2.5 border-b border-slate-100">
                        <p className="text-sm font-semibold truncate">{currentUser.name}</p>
                        <p className="text-xs text-onit-teal font-medium">{ROLE_LABEL[currentUser.role]}</p>
                      </div>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          setView('dashboard');
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2.5 hover:bg-onit-ice transition"
                      >
                        <LayoutDashboard className="w-4 h-4 text-onit-teal" />
                        <span>Open Dashboard</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          openAuth(currentUser.role, 'login');
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2.5 hover:bg-onit-ice transition"
                      >
                        <User className="w-4 h-4 text-onit-teal" />
                        <span>Switch Portal / Account</span>
                      </button>
                      <button
                        onClick={() => {
                          setMenuOpen(false);
                          logout();
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm flex items-center gap-2.5 text-red-600 hover:bg-red-50 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuth('customer', 'login')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-onit-cyan hover:bg-cyan-400 text-onit-black text-sm font-bold shadow-sm transition"
              >
                <User className="w-4 h-4" />
                <span>Login / Register</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setQrModalOpen(true)}
              className="p-2 rounded-lg text-onit-cyan border border-onit-cyan/30"
              aria-label="Scan QR to Book"
            >
              <QrCode className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="p-2 rounded-lg text-white hover:bg-white/10"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-onit-dark border-t border-white/10 px-4 pt-3 pb-5 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-onit-cyan"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-white/10 flex flex-col gap-2">
              {currentUser ? (
                <>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      setView('dashboard');
                    }}
                    className="w-full py-2.5 rounded-xl bg-onit-cyan text-onit-black font-bold text-sm"
                  >
                    Open {ROLE_LABEL[currentUser.role]} Dashboard
                  </button>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      logout();
                    }}
                    className="w-full py-2.5 rounded-xl border border-white/15 text-slate-200 text-sm"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth('customer', 'login');
                  }}
                  className="w-full py-2.5 rounded-xl bg-onit-cyan text-onit-black font-bold text-sm"
                >
                  Login / Register (4 Portals)
                </button>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};
