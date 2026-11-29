import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ArrowUpRight } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { BusinessSettings, BusinessHour } from '../../types';
import { weekdayName } from '../../lib/utils';
import { format, parse } from 'date-fns';

// Legal pages: fill in a real URL to show a link (entries without one stay hidden).
const LEGAL_LINKS = [
  { label: 'Privacy', href: '' },
  { label: 'Terms', href: '' },
  { label: 'Safety', href: '' },
];

interface FooterProps {
  settings: BusinessSettings | null;
  businessHours: BusinessHour[];
}

function fmtTime(t: string) {
  try {
    return format(parse(t, 'HH:mm:ss', new Date()), 'h:mm a');
  } catch {
    return t;
  }
}

export function Footer({ settings, businessHours }: FooterProps) {
  const name = settings?.business_name ?? 'DriveWell Driving School';
  const email = settings?.business_email ?? 'hello@drivewell.school';
  const phone = settings?.business_phone ?? '(555) 123-4567';
  const address = settings?.business_address ?? 'City center driving hub';
  const year = new Date().getFullYear();
  const legalLinks = LEGAL_LINKS.filter((l) => l.href);

  const sortedHours = [...businessHours].sort((a, b) => a.weekday - b.weekday);

  return (
    <footer className="relative mt-12 overflow-hidden bg-ink-950 text-ink-100">
      <div className="pointer-events-none absolute inset-0 opacity-50 bg-mesh-dark" />
      <div className="pointer-events-none absolute -top-32 right-0 h-72 w-72 rounded-full bg-navy-700/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-10 h-72 w-72 rounded-full bg-sun-400/10 blur-3xl" />

      <div className="container-page relative">
        <div className="grid grid-cols-1 gap-10 py-16 md:grid-cols-12 lg:gap-14">
          <div className="md:col-span-5">
            <Logo name={name} variant="light" />
            <p className="mt-5 max-w-md text-sm leading-relaxed text-ink-300">
              {name} pairs students with certified, patient driving instructors. Calm lessons,
              real progress, and a confident start on the road.
            </p>

            <div className="mt-7 space-y-3 text-sm">
              <ContactRow icon={<MapPin className="h-4 w-4" />} text={address} />
              <ContactRow icon={<Phone className="h-4 w-4" />} text={phone} href={`tel:${phone.replace(/[^\d+]/g, '')}`} />
              <ContactRow icon={<Mail className="h-4 w-4" />} text={email} href={`mailto:${email}`} />
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Explore
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {[
                { label: 'Driving lessons', href: '#services' },
                { label: 'How it works', href: '#how-it-works' },
                { label: 'About us', href: '#about' },
                { label: 'Book a lesson', href: '#booking' },
              ].map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="inline-flex items-center gap-1 text-ink-200 transition-colors hover:text-white"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1 text-ink-300 transition-colors hover:text-white"
                >
                  Staff sign in
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-400">
              Business hours
            </div>
            <ul className="mt-4 divide-y divide-white/5 rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur">
              {sortedHours.length === 0
                ? Array.from({ length: 7 }).map((_, i) => (
                    <li key={i} className="flex items-center justify-between px-4 py-2.5 text-sm">
                      <span className="text-ink-300">{weekdayName(i)}</span>
                      <span className="text-ink-400">—</span>
                    </li>
                  ))
                : sortedHours.map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between px-4 py-2.5 text-sm"
                    >
                      <span className="text-ink-200">{weekdayName(h.weekday)}</span>
                      <span className="font-semibold text-white">
                        {h.is_open ? `${fmtTime(h.start_time)} – ${fmtTime(h.end_time)}` : 'Closed'}
                      </span>
                    </li>
                  ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 border-t border-white/10 py-6 text-xs text-ink-400 sm:flex-row sm:items-center">
          <div>© {year} {name}. All rights reserved.</div>
          {legalLinks.length > 0 && (
            <div className="flex items-center gap-4">
              {legalLinks.map((l) => (
                <a key={l.label} href={l.href} className="hover:text-white">
                  {l.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

function ContactRow({ icon, text, href }: { icon: React.ReactNode; text: string; href?: string }) {
  const Inner = (
    <span className="flex items-center gap-3 text-ink-200">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/5 text-ink-100 ring-1 ring-white/10">
        {icon}
      </span>
      {text}
    </span>
  );
  return href ? (
    <a href={href} className="transition-colors hover:text-white">
      {Inner}
    </a>
  ) : (
    <div>{Inner}</div>
  );
}
