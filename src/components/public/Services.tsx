import { ArrowRight, Clock, CheckCircle2 } from 'lucide-react';
import { Service } from '../../types';
import { formatCurrency, formatDuration } from '../../lib/utils';
import { imageForService } from '../../lib/images';

interface ServicesProps {
  services: Service[];
  loading: boolean;
  onSelectService: (service: Service) => void;
}

export function Services({ services, loading, onSelectService }: ServicesProps) {
  return (
    <section id="services" className="relative py-20 sm:py-28">
      <div className="container-page">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-2 lg:gap-12">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-navy-700" />
              Driving lessons
            </div>
            <h2 className="display-font mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
              Lessons designed for{' '}
              <span className="text-navy-800">every stage</span> of your driving journey.
            </h2>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-ink-600">
            From your very first time behind the wheel to road test preparation, our certified
            instructors build calm, structured lessons around your pace, your goals, and your
            schedule.
          </p>
        </div>

        <div className="mt-12">
          {loading ? (
            <ServicesSkeleton />
          ) : services.length === 0 ? (
            <EmptyServices />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {services.map((service, idx) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  highlighted={idx === 1}
                  onSelect={() => onSelectService(service)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function ServiceCard({
  service,
  highlighted,
  onSelect,
}: {
  service: Service;
  highlighted?: boolean;
  onSelect: () => void;
}) {
  const image = imageForService(service.name);

  return (
    <div
      className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated ${
        highlighted ? 'border-navy-900/15 ring-1 ring-navy-900/5' : 'border-ink-100'
      }`}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <img
          src={image}
          alt={`${service.name} — driving lesson`}
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-ink-950/10 to-transparent" />
        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-ink-800 shadow-soft backdrop-blur">
          <Clock className="h-3 w-3" />
          {formatDuration(service.duration_minutes)}
        </div>
        {highlighted && (
          <div className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-sun-300 px-2.5 py-1 text-[11px] font-bold text-ink-900 shadow-soft">
            Popular
          </div>
        )}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
          <h3 className="display-font max-w-[70%] text-xl font-extrabold leading-tight text-white drop-shadow-sm">
            {service.name}
          </h3>
          <div className="rounded-xl bg-white px-2.5 py-1.5 text-sm font-extrabold text-ink-900 shadow-card">
            {formatCurrency(service.price)}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="line-clamp-3 text-sm leading-relaxed text-ink-600">
          {service.description ||
            'A focused driving lesson tailored to your skill level — taught by a certified, patient instructor in a calm, professional environment.'}
        </p>

        <ul className="mt-4 space-y-1.5">
          <Feature text="Certified instructor & dual-control car" />
          <Feature text="Door-to-door pickup options" />
          <Feature text="Personalised lesson plan" />
        </ul>

        <button
          onClick={onSelect}
          className="mt-6 inline-flex items-center justify-between rounded-2xl border border-ink-200 bg-ink-50 px-4 py-3 text-sm font-semibold text-ink-900 transition-all duration-200 hover:border-navy-200 hover:bg-white hover:shadow-card"
        >
          <span>Reserve this lesson</span>
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-ink-900 text-white transition-transform duration-200 group-hover:translate-x-0.5">
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>
    </div>
  );
}

function Feature({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2 text-xs text-ink-600">
      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-none text-emerald-600" />
      <span>{text}</span>
    </li>
  );
}

function ServicesSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card">
          <div className="aspect-[4/3] w-full bg-ink-100 shimmer" />
          <div className="p-6">
            <div className="h-5 w-2/3 rounded bg-ink-100 shimmer" />
            <div className="mt-3 h-4 w-full rounded bg-ink-100 shimmer" />
            <div className="mt-2 h-4 w-5/6 rounded bg-ink-100 shimmer" />
            <div className="mt-6 h-10 w-full rounded-2xl bg-ink-100 shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyServices() {
  return (
    <div className="rounded-3xl border border-dashed border-ink-200 bg-white p-12 text-center shadow-soft">
      <h3 className="display-font text-xl font-bold text-ink-900">New lessons coming soon</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-ink-600">
        We're refining our driving lesson program. Check back shortly or contact us to be
        notified when bookings open.
      </p>
    </div>
  );
}
