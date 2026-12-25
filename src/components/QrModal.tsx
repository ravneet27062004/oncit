import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowRight, ExternalLink, ShieldCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const QrModal: React.FC = () => {
  const { qrModalOpen, setQrModalOpen, cms, openBookingModal } = useApp();

  if (!qrModalOpen) return null;

  const qrUrl = cms.qrRedirectBase || `${window.location.origin}/#book`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-onit-black/75 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 sm:p-8 text-center animate-slide-up">
        <button
          onClick={() => setQrModalOpen(false)}
          className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-onit-black hover:bg-slate-100 transition"
          aria-label="Close QR Modal"
        >
          <X className="w-5 h-5" />
        </button>

        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-onit-ice text-onit-teal text-xs font-semibold mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          Instant Ticket Booking
        </span>

        <h3 className="text-2xl font-display font-bold text-onit-black">
          Scan the QR to Book the Service
        </h3>
        <p className="text-sm text-slate-600 mt-1.5">
          Scan the QR code, select the service and book your ticket.
        </p>

        <div className="mt-6 inline-flex flex-col items-center p-5 rounded-2xl bg-white border-2 border-onit-teal/20 shadow-card">
          <QRCodeSVG
            value={qrUrl}
            size={200}
            level="H"
            includeMargin={false}
            fgColor="#0A0F14"
            bgColor="#FFFFFF"
          />
          <p className="mt-3 text-[11px] font-mono text-slate-500 break-all max-w-[220px]">
            {qrUrl}
          </p>
        </div>

        <p className="text-xs text-slate-500 mt-4">
          No upfront fees. Transparent quotes shared after on-site inspection.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={() => {
              setQrModalOpen(false);
              openBookingModal();
            }}
            className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-onit-black hover:bg-onit-teal text-white font-semibold text-sm transition"
          >
            <span>Open Booking Form</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href={qrUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl border border-slate-200 hover:border-onit-teal text-slate-700 font-medium text-sm transition"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Preview URL</span>
          </a>
        </div>
      </div>
    </div>
  );
};
