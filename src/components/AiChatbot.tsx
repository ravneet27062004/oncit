import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  MessageSquare,
  PhoneCall,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actions?: { label: string; onClick: () => void }[];
}

export const AiChatbot: React.FC = () => {
  const {
    chatbotOpen,
    setChatbotOpen,
    services,
    pinCodes,
    technicians,
    bookings,
    faqs,
    cms,
    currentUser,
    openBookingModal,
    cancelBooking,
    rescheduleBooking,
    addComplaint,
    addLead,
  } = useApp();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-0',
      sender: 'bot',
      text: 'Hi! I’m the ONIT AI Assistant. I can help you check PIN code availability, book any of our 9 services, track a Ticket ID, cancel/reschedule, file a complaint, or connect you to human support.',
    },
  ]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'chat' | 'complaint'>('chat');
  const [cmpSubject, setCmpSubject] = useState('');
  const [cmpMessage, setCmpMessage] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatbotOpen]);

  const addBot = (text: string, actions?: ChatMessage['actions']) => {
    setMessages((prev) => [
      ...prev,
      { id: 'b-' + Date.now() + Math.random().toString(36).slice(2, 5), sender: 'bot', text, actions },
    ]);
  };

  const handleQuery = (raw: string) => {
    const text = raw.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      { id: 'u-' + Date.now(), sender: 'user', text },
    ]);
    setInput('');

    const lower = text.toLowerCase();

    // 1. Check Ticket ID lookup
    const ticketMatch = text.toUpperCase().match(/ONIT-\d{4}-\d{3,5}/);
    if (ticketMatch) {
      const booking = bookings.find((b) => b.id.toUpperCase() === ticketMatch[0]);
      if (booking) {
        const actions: ChatMessage['actions'] = [];
        if (booking.status !== 'Completed' && booking.status !== 'Cancelled') {
          actions.push({
            label: 'Reschedule +1 Day',
            onClick: () => {
              const d = new Date(booking.preferredDate);
              d.setDate(d.getDate() + 1);
              const nextDate = d.toISOString().slice(0, 10);
              rescheduleBooking(booking.id, nextDate, booking.preferredTime);
              addBot(`Done! Ticket ${booking.id} is rescheduled to ${nextDate} (${booking.preferredTime}).`);
            },
          });
          actions.push({
            label: 'Cancel Ticket',
            onClick: () => {
              cancelBooking(booking.id, 'Cancelled via AI Chatbot');
              addBot(`Ticket ${booking.id} has been cancelled. Need to book again anytime?`);
            },
          });
        }
        addBot(
          `Ticket ${booking.id} — ${booking.serviceName} (${booking.subService})\nStatus: ${booking.status}\nTechnician: ${
            booking.technicianName ?? 'Assignment in progress'
          }\nScheduled: ${booking.preferredDate} • ${booking.preferredTime}\nCompletion OTP: ${booking.completionOtp}`,
          actions
        );
      } else {
        addBot(
          `I couldn't find ticket ${ticketMatch[0]}. Please double-check the ID (e.g., ONIT-2026-1001) or connect with human support.`
        );
      }
      return;
    }

    // 2. Check 6-digit PIN Code availability
    const pinMatch = text.match(/\b\d{6}\b/);
    if (pinMatch) {
      const pin = pinMatch[0];
      const area = pinCodes.find((p) => p.pin === pin);
      const techs = technicians.filter((t) => t.active && t.pinCodes.includes(pin));
      if (techs.length > 0) {
        const skillNames = Array.from(
          new Set(
            techs.flatMap((t) => t.skills.map((id) => services.find((s) => s.id === id)?.name ?? id))
          )
        );
        addBot(
          `Good news! ${techs.length} verified ONIT technician(s) serve PIN ${pin}${
            area ? ` (${area.area}, ${area.city})` : ''
          }.\nAvailable categories: ${skillNames.join(', ')}.\n(Personal phone numbers stay private until booking.)`,
          [
            {
              label: `Book in ${pin}`,
              onClick: () => {
                openBookingModal('electrician', { pinCode: pin });
                setChatbotOpen(false);
              },
            },
          ]
        );
      } else {
        addBot(
          `PIN ${pin} is outside our instant demo roster, or we can dispatch a standby partner. You can still submit a booking request!`,
          [
            {
              label: `Request Service in ${pin}`,
              onClick: () => {
                openBookingModal('electrician', { pinCode: pin });
                setChatbotOpen(false);
              },
            },
          ]
        );
      }
      return;
    }

    // 3. Complaint trigger
    if (lower.includes('complaint') || lower.includes('issue') || lower.includes('escalat')) {
      setMode('complaint');
      addBot('I can register a complaint directly to our Admin desk. Fill out the quick form below.');
      return;
    }

    // 4. Cancel / Reschedule helper
    if (lower.includes('cancel') || lower.includes('reschedule')) {
      const active = bookings.find((b) => b.status !== 'Completed' && b.status !== 'Cancelled');
      addBot(
        active
          ? `Type your Ticket ID (e.g., ${active.id}) and I'll offer instant Cancel and Reschedule buttons right here!`
          : 'Share your Ticket ID (like ONIT-2026-1001) and I will help cancel or reschedule it immediately.'
      );
      return;
    }

    // 5. Human support
    if (lower.includes('human') || lower.includes('agent') || lower.includes('call') || lower.includes('support')) {
      addBot(
        `You can reach our Indirapuram support desk directly:\nPhone: ${cms.phonePrimary} / ${cms.phoneSecondary}\nEmail: ${cms.email}\nAddress: ${cms.officeAddress}`,
        [
          {
            label: 'Request Callback',
            onClick: () => {
              addLead({
                name: currentUser?.name ?? 'Chatbot Visitor',
                phone: currentUser?.phone ?? cms.phonePrimary,
                email: currentUser?.email ?? 'visitor@onit.services',
                type: 'Chatbot Escalation',
                message: 'Requested human callback via AI Chatbot.',
              });
              addBot('Callback request logged! Our support team will contact you shortly.');
            },
          },
        ]
      );
      return;
    }

    // 6. Match specific service booking request
    const matchedService = services.find(
      (s) =>
        lower.includes(s.name.toLowerCase()) ||
        (s.id === 'ac-services' && /\bac\b/.test(lower)) ||
        (s.id === 'ro-services' && /\bro\b|purifier|water/.test(lower)) ||
        (s.id === 'pick-drop' && /pick|drop|delivery|parcel/.test(lower)) ||
        (s.id === 'digital-lock' && /lock|biometric|smart lock/.test(lower))
    );
    if (matchedService) {
      addBot(
        `${matchedService.name}: ${matchedService.description}\nTurnaround: ${matchedService.turnaround}. Zero upfront fees — transparent quote after on-site inspection.`,
        [
          {
            label: `Book ${matchedService.name}`,
            onClick: () => {
              openBookingModal(matchedService.id);
              setChatbotOpen(false);
            },
          },
        ]
      );
      return;
    }

    // 7. Admin-managed FAQ knowledge base
    const matchedFaq = faqs.find((f) =>
      f.keywords.some((kw) => lower.includes(kw.toLowerCase()))
    );
    if (matchedFaq) {
      addBot(matchedFaq.answer);
      return;
    }

    // Fallback
    addBot(
      'I can help you with:\n• PIN code availability (try "201014")\n• Tracking tickets (try "ONIT-2026-1001")\n• Booking any service (e.g., "Book AC Service")\n• Cancelling, rescheduling, or filing a complaint\n• Connecting to human support'
    );
  };

  const handleComplaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmpSubject.trim() || !cmpMessage.trim()) return;
    const cmp = addComplaint({
      userId: currentUser?.id ?? 'guest',
      userName: currentUser?.name ?? 'Website Visitor',
      role: currentUser?.role ?? 'customer',
      subject: cmpSubject.trim(),
      message: cmpMessage.trim(),
    });
    setCmpSubject('');
    setCmpMessage('');
    setMode('chat');
    addBot(`Complaint ${cmp.id} registered and escalated to our Super Admin support desk.`);
  };

  const quickChips = [
    'Check PIN 201014',
    'Track ONIT-2026-1001',
    'Book AC Service',
    'Pricing info',
    'File complaint',
    'Human support',
  ];

  return (
    <>
      {/* Floating launcher — safely spaced above footer text */}
      {!chatbotOpen && (
        <button
          onClick={() => setChatbotOpen(true)}
          className="fixed bottom-5 right-5 z-40 group inline-flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-onit-black hover:bg-onit-teal text-white shadow-2xl border border-onit-cyan/40 transition-all hover:scale-[1.03]"
          aria-label="Open ONIT AI Assistant"
        >
          <span className="w-8 h-8 rounded-full bg-onit-cyan text-onit-black flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </span>
          <span className="text-sm font-semibold hidden sm:inline">ONIT AI Help</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      )}

      {/* Chat Window */}
      {chatbotOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[390px] h-[540px] max-h-[82vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-onit-black text-white px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-onit-cyan/20 border border-onit-cyan/40 text-onit-cyan flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm leading-tight">ONIT AI Assistant</h4>
                <p className="text-[11px] text-emerald-300 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Live with Booking & PIN Data
                </p>
              </div>
            </div>
            <button
              onClick={() => setChatbotOpen(false)}
              className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition"
              aria-label="Close AI Chatbot"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-onit-surface scrollbar-thin">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-full bg-onit-teal text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-onit-black text-white rounded-br-sm'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                  {m.actions && m.actions.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {m.actions.map((a, i) => (
                        <button
                          key={i}
                          onClick={a.onClick}
                          className="px-2.5 py-1 rounded-lg bg-onit-ice hover:bg-onit-teal text-onit-teal hover:text-white font-semibold text-[11px] border border-onit-teal/20 transition"
                        >
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {mode === 'complaint' && (
              <form
                onSubmit={handleComplaintSubmit}
                className="bg-white rounded-2xl p-3.5 border border-onit-teal/30 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-onit-black flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-onit-teal" />
                    Register Complaint
                  </span>
                  <button
                    type="button"
                    onClick={() => setMode('chat')}
                    className="text-[11px] text-slate-400 hover:text-slate-700"
                  >
                    Cancel
                  </button>
                </div>
                <input
                  type="text"
                  required
                  value={cmpSubject}
                  onChange={(e) => setCmpSubject(e.target.value)}
                  placeholder="Subject or Ticket ID"
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-onit-teal"
                />
                <textarea
                  rows={2}
                  required
                  value={cmpMessage}
                  onChange={(e) => setCmpMessage(e.target.value)}
                  placeholder="Describe your concern..."
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-onit-teal resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-lg bg-onit-teal text-white text-xs font-semibold hover:bg-onit-tealDark transition"
                >
                  Submit Complaint
                </button>
              </form>
            )}

            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-thin">
            {quickChips.map((chip) => (
              <button
                key={chip}
                onClick={() => handleQuery(chip)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-onit-ice hover:bg-onit-teal text-onit-teal hover:text-white text-[11px] font-semibold transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleQuery(input);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask, enter PIN or Ticket ID..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm outline-none focus:border-onit-teal focus:ring-2 focus:ring-onit-cyan/20"
            />
            <button
              type="submit"
              className="p-2.5 rounded-xl bg-onit-black hover:bg-onit-teal text-white transition"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
            <a
              href={`tel:${cms.phonePrimary}`}
              className="p-2.5 rounded-xl bg-onit-ice text-onit-teal hover:bg-onit-teal hover:text-white transition"
              title={`Call Support: ${cms.phonePrimary}`}
            >
              <PhoneCall className="w-4 h-4" />
            </a>
          </form>
        </div>
      )}
    </>
  );
};
