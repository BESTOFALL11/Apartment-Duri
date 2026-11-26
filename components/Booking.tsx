import React, { useState, useMemo } from 'react';
import { m } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  ExternalLink,
  CalendarRange,
  Check,
  Copy,
  Sparkles,
  X,
} from 'lucide-react';
import {
  PHONE_NUMBER,
  PHONE_DIGITS,
  EMAIL_ADDRESS,
  BOOKING_COM_URL,
  GOOGLE_MAPS_URL,
} from '../constants';
import { SelectedDateRange } from '../types';
import AvailabilityCalendar, { formatDisplayDate } from './AvailabilityCalendar';

const Booking: React.FC = () => {
  const [selectedRange, setSelectedRange] = useState<SelectedDateRange>({
    checkIn: null,
    checkOut: null,
    nights: 0,
  });
  const [copied, setCopied] = useState(false);

  const inquiryMessage = useMemo(() => {
    if (selectedRange.checkIn && selectedRange.checkOut && selectedRange.nights > 0) {
      return `Hello! I'd like to ask about availability and direct rates for Apartment Duri in Pefkochori from ${formatDisplayDate(
        selectedRange.checkIn
      )} to ${formatDisplayDate(selectedRange.checkOut)} (${selectedRange.nights} night${
        selectedRange.nights === 1 ? '' : 's'
      }).`;
    }
    return `Hello! I'd like to inquire about availability and direct rates for Apartment Duri in Pefkochori, Halkidiki.`;
  }, [selectedRange]);

  const whatsappHref = `https://wa.me/${PHONE_DIGITS}?text=${encodeURIComponent(inquiryMessage)}`;
  const viberHref = `viber://chat?number=%2B${PHONE_DIGITS}`;
  const mailtoHref = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(
    selectedRange.checkIn && selectedRange.checkOut
      ? `Apartment Duri Inquiry (${selectedRange.checkIn} to ${selectedRange.checkOut})`
      : 'Apartment Duri Availability Inquiry'
  )}&body=${encodeURIComponent(inquiryMessage)}`;

  const handleCopyMessage = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inquiryMessage);
      } else {
        const ta = document.createElement('textarea');
        ta.value = inquiryMessage;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore if clipboard blocked
    }
  };

  return (
    <section id="book" className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <m.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-2xl mx-auto mb-12 md:mb-16"
        >
          <span className="text-aegean font-semibold tracking-[0.22em] text-xs uppercase block mb-3">
            Plan Your Stay
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold text-ink tracking-tight mb-4">
            Availability &amp; Direct Booking
          </h2>
          <p className="text-muted text-base sm:text-lg">
            Check live dates synced from Booking.com, then message us directly for the best rate
            with zero platform commissions.
          </p>
        </m.div>

        {/* Side-by-Side Layout: Calendar Left (7 cols) + Direct Inquiry Right (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <AvailabilityCalendar
              selectedRange={selectedRange}
              onSelectRange={setSelectedRange}
            />
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="lg:col-span-5"
          >
            <div className="bg-white border border-sand-line rounded-3xl p-6 sm:p-8 shadow-editorial">
              {/* Direct Booking Benefit Pill */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-aegean-mist text-aegean text-xs font-semibold mb-4">
                <Sparkles size={13} aria-hidden="true" />
                Best Direct Rate · No Booking Fees
              </div>

              <h3 className="font-serif text-3xl font-semibold text-ink tracking-tight mb-2">
                Reserve Directly
              </h3>
              <p className="text-sm text-muted leading-relaxed mb-6">
                Reach the hosts directly on WhatsApp, Viber, or email for fast personal replies and
                direct seasonal pricing.
              </p>

              {/* Selected Stay Summary */}
              <div className="rounded-2xl bg-sand border border-sand-line p-4 mb-6">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-aegean flex items-center gap-1.5">
                    <CalendarRange size={14} aria-hidden="true" />
                    Your Inquiry Dates
                  </span>
                  {selectedRange.checkIn && (
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedRange({ checkIn: null, checkOut: null, nights: 0 })
                      }
                      aria-label="Clear selected dates"
                      className="text-xs text-muted hover:text-ink inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X size={13} /> Clear
                    </button>
                  )}
                </div>

                {selectedRange.checkIn && selectedRange.checkOut ? (
                  <div>
                    <p className="text-sm font-bold text-ink">
                      {formatDisplayDate(selectedRange.checkIn)} &rarr;{' '}
                      {formatDisplayDate(selectedRange.checkOut)}
                    </p>
                    <p className="text-xs text-olive font-semibold mt-0.5">
                      {selectedRange.nights} night{selectedRange.nights === 1 ? '' : 's'} selected ·
                      Message pre-filled below
                    </p>
                  </div>
                ) : selectedRange.checkIn ? (
                  <p className="text-xs text-ink/80">
                    Check-in: <strong>{formatDisplayDate(selectedRange.checkIn)}</strong> — select
                    a check-out date on the calendar.
                  </p>
                ) : (
                  <p className="text-xs text-muted">
                    Select open dates on the calendar to pre-fill your message, or reach out
                    anytime to ask about upcoming availability.
                  </p>
                )}
              </div>

              {/* Action Buttons (all guaranteed visible via viewport once) */}
              <div className="space-y-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2.5 w-full px-5 py-3.5 rounded-2xl bg-[#1F8A5B] hover:bg-[#19744C] text-white font-semibold text-sm sm:text-base shadow-sm transition-colors"
                >
                  <MessageCircle size={19} aria-hidden="true" />
                  Chat on WhatsApp
                </a>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={viberHref}
                    className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-[#6B48B8] hover:bg-[#5A3BA0] text-white font-semibold text-sm shadow-sm transition-colors"
                  >
                    <Phone size={17} aria-hidden="true" />
                    Chat on Viber
                  </a>

                  <a
                    href={mailtoHref}
                    className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl bg-aegean hover:bg-aegean-bright text-white font-semibold text-sm shadow-sm transition-colors"
                  >
                    <Mail size={17} aria-hidden="true" />
                    Send Email
                  </a>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-aegean transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check size={14} className="text-olive" />
                        Copied inquiry text
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy inquiry for Viber
                      </>
                    )}
                  </button>

                  <a
                    href={BOOKING_COM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-aegean hover:underline"
                  >
                    Or view on Booking.com
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Direct Contact Info */}
              <div className="mt-7 pt-6 border-t border-sand-line space-y-3.5 text-sm">
                <a
                  href={`tel:${PHONE_NUMBER.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 text-ink hover:text-aegean transition-colors"
                >
                  <span className="h-9 w-9 rounded-full bg-sand flex items-center justify-center text-aegean shrink-0 border border-sand-line">
                    <Phone size={15} aria-hidden="true" />
                  </span>
                  <span className="font-medium">{PHONE_NUMBER}</span>
                </a>

                <a
                  href={`mailto:${EMAIL_ADDRESS}`}
                  className="flex items-center gap-3 text-ink hover:text-aegean transition-colors"
                >
                  <span className="h-9 w-9 rounded-full bg-sand flex items-center justify-center text-aegean shrink-0 border border-sand-line">
                    <Mail size={15} aria-hidden="true" />
                  </span>
                  <span className="font-medium break-all">{EMAIL_ADDRESS}</span>
                </a>

                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-ink hover:text-aegean transition-colors"
                >
                  <span className="h-9 w-9 rounded-full bg-sand flex items-center justify-center text-aegean shrink-0 border border-sand-line">
                    <MapPin size={15} aria-hidden="true" />
                  </span>
                  <span className="font-medium">Pefkochori, Kassandra, Halkidiki, Greece</span>
                </a>
              </div>
            </div>
          </m.div>
        </div>
      </div>
    </section>
  );
};

export default Booking;
