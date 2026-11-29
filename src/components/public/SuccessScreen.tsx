import { CalendarDays, CheckCircle2, Clock, Mail, MapPin, Phone, User, ArrowRight } from 'lucide-react';
import { BookingSummary } from './Booking';
import {
  formatCurrency,
  formatDateLong,
  formatDuration,
  formatTimeLabel,
} from '../../lib/utils';
import { IMAGES } from '../../lib/images';

interface SuccessScreenProps {
  booking: BookingSummary;
  onBookAnother: () => void;
}

export function SuccessScreen({ booking, onBookAnother }: SuccessScreenProps) {
  const { service, date, start, end, fullName, email, phone, notes, businessSettings } = booking;
  return (
    <section className="relative py-20 sm:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-mesh-light opacity-60" />
      <div className="container-page">
        <div className="mx-auto max-w-3xl animate-scale-in">
          <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-elevated">
            <div className="relative h-44 w-full overflow-hidden">
              <img
                src={IMAGES.bookingAccent}
                alt="Open road ready for a driving lesson"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-ink-950/30 to-transparent" />
              <div className="absolute left-6 top-6 inline-flex items-center gap-2 rounded-full bg-emerald-500 px-3 py-1.5 text-xs font-bold text-white shadow-card">
                <CheckCircle2 className="h-4 w-4" />
                Booking received
              </div>
              <div role="status" className="absolute bottom-6 left-6 right-6 text-white">
                <h2 className="display-font text-2xl font-extrabold sm:text-3xl">
                  Request received, {fullName.split(' ')[0]}.
                </h2>
                <p className="mt-1 max-w-md text-sm text-white/85">
                  Your driving lesson request is pending confirmation. We'll reach out shortly
                  to finalize details.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-0 lg:grid-cols-12">
              <div className="lg:col-span-7 lg:border-r lg:border-ink-100">
                <div className="px-6 py-7 sm:px-10">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                    Appointment summary
                  </div>
                  <h3 className="display-font mt-1 text-xl font-bold text-ink-900">
                    {service.name}
                  </h3>

                  <div className="mt-5 space-y-3 text-sm">
                    <Row icon={<CalendarDays className="h-4 w-4" />} label="Date" value={formatDateLong(date)} />
                    <Row
                      icon={<Clock className="h-4 w-4" />}
                      label="Time"
                      value={`${formatTimeLabel(start)} — ${formatTimeLabel(end)}`}
                    />
                    <Row
                      icon={<Clock className="h-4 w-4" />}
                      label="Duration"
                      value={formatDuration(service.duration_minutes)}
                    />
                  </div>

                  <div className="my-6 hairline" />

                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                    Student details
                  </div>
                  <div className="mt-3 space-y-3 text-sm">
                    <Row icon={<User className="h-4 w-4" />} label="Name" value={fullName} />
                    <Row icon={<Mail className="h-4 w-4" />} label="Email" value={email} />
                    <Row icon={<Phone className="h-4 w-4" />} label="Phone" value={phone} />
                    {notes && (
                      <div className="rounded-xl bg-ink-50 p-3 text-xs text-ink-700">
                        <span className="font-semibold text-ink-900">Notes:</span> {notes}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <aside className="bg-gradient-to-b from-ink-50/50 to-white lg:col-span-5">
                <div className="px-6 py-7 sm:px-8">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                    Lesson total
                  </div>
                  <div className="display-font mt-1 text-3xl font-extrabold text-ink-900">
                    {formatCurrency(service.price)}
                  </div>
                  <p className="mt-1 text-[11px] text-ink-500">
                    No charge until your instructor confirms the booking.
                  </p>

                  <div className="my-5 hairline" />

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 font-semibold text-ink-900">
                      <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
                      What happens next
                    </div>
                    <ul className="space-y-2 text-xs text-ink-600">
                      <li className="flex gap-2">
                        <span className="font-bold text-ink-900">1.</span>
                        Our team reviews your request and confirms your driving instructor.
                      </li>
                      <li className="flex gap-2">
                        <span className="font-bold text-ink-900">2.</span>
                        We contact you by phone or email to confirm lesson details and pickup.
                      </li>
                      <li className="flex gap-2">
                        <span className="font-bold text-ink-900">3.</span>
                        Your instructor arrives in a dual-control learner car, ready to begin.
                      </li>
                    </ul>
                  </div>

                  {businessSettings && (
                    <div className="mt-6 rounded-xl border border-ink-100 bg-white p-3 shadow-soft">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                        Driving school
                      </div>
                      <div className="mt-1 text-sm font-semibold text-ink-900">
                        {businessSettings.business_name}
                      </div>
                      <div className="mt-1 flex items-start gap-2 text-xs text-ink-600">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 flex-none" />
                        {businessSettings.business_address}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-ink-600">
                        <Phone className="h-3.5 w-3.5 flex-none" />
                        {businessSettings.business_phone}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-ink-600">
                        <Mail className="h-3.5 w-3.5 flex-none" />
                        {businessSettings.business_email}
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </div>

            <div className="border-t border-ink-100 bg-white px-6 py-5 sm:px-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-ink-500">
                  We'll confirm your request by phone or email. Please save this page or
                  screenshot the details.
                </p>
                <button onClick={onBookAnother} className="btn-primary">
                  Book another lesson
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-ink-500">
        {icon}
        {label}
      </span>
      <span className="text-right font-semibold text-ink-900">{value}</span>
    </div>
  );
}
