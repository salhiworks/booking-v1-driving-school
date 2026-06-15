import { ArrowRight, ShieldCheck, Star, Sparkles, MapPin, Clock } from 'lucide-react';
import { IMAGES } from '../../lib/images';
import { BusinessSettings } from '../../types';

interface HeroProps {
  settings: BusinessSettings | null;
  onBookClick: () => void;
  onLearnMore: () => void;
}

export function Hero({ settings, onBookClick, onLearnMore }: HeroProps) {
  const businessName = settings?.business_name ?? 'DriveWell Driving School';

  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-32 sm:pb-24">
      {/* Background mesh */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-mesh-light" />
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-gradient-to-b from-white via-white/40 to-transparent" />
      <div className="pointer-events-none absolute -top-32 -right-16 -z-10 h-[420px] w-[420px] rounded-full bg-gradient-to-br from-sun-200/60 to-sun-50/0 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 -z-10 h-[480px] w-[480px] rounded-full bg-gradient-to-tr from-navy-200/50 to-transparent blur-3xl" />

      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Copy column */}
          <div className="lg:col-span-6 animate-slide-up">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-ink-200/70 bg-white/70 px-3 py-1.5 text-xs font-semibold text-ink-700 shadow-soft backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-sun-500" />
              Now accepting students for the {new Date().getFullYear()} season
            </div>

            <h1 className="display-font text-4xl font-extrabold leading-[1.05] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
              Learn to drive with{' '}
              <span className="relative inline-block">
                <span className="relative z-10">confidence</span>
                <span className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-full bg-sun-300/70" />
              </span>
              .{' '}
              <span className="text-ink-500">Calm lessons.</span>{' '}
              <span className="text-ink-500">Real progress.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-ink-600 sm:text-lg">
              {businessName.split(' ')[0] || 'DriveWell'} pairs you with certified, patient
              instructors who teach safe habits, road awareness, and confidence —
              from your very first lesson to road test day.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button onClick={onBookClick} className="btn-primary">
                Book your driving lesson
                <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={onLearnMore} className="btn-secondary">
                Explore lessons
              </button>
            </div>

            {/* Trust strip */}
            <div className="mt-10 grid grid-cols-3 gap-4 sm:max-w-md">
              <Trust label="Certified instructors" icon={<ShieldCheck className="h-4 w-4" />} />
              <Trust label="5★ student rated" icon={<Star className="h-4 w-4" />} />
              <Trust label="Local pickup" icon={<MapPin className="h-4 w-4" />} />
            </div>
          </div>

          {/* Image column */}
          <div className="relative lg:col-span-6">
            <div className="relative">
              {/* Main image card */}
              <div className="relative overflow-hidden rounded-3xl border border-white/50 bg-white shadow-elevated">
                <div className="aspect-[5/6] w-full sm:aspect-[4/5]">
                  <img
                    src={IMAGES.hero}
                    alt="Student practicing safe driving with a certified driving instructor on a calm city road"
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink-950/40 via-transparent to-transparent" />

                {/* Floating session card */}
                <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl border border-white/60 bg-white/90 p-3 shadow-card backdrop-blur">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-navy-900 text-white">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                      Next available
                    </div>
                    <div className="truncate text-sm font-semibold text-ink-900">
                      Today · Beginner Driving Lesson · 4:30 PM
                    </div>
                  </div>
                  <button
                    onClick={onBookClick}
                    className="rounded-full bg-sun-300 px-3 py-1.5 text-xs font-bold text-ink-900 hover:bg-sun-400"
                  >
                    Reserve
                  </button>
                </div>
              </div>

              {/* Floating accent card */}
              <div className="absolute -left-4 -top-6 hidden w-48 rotate-[-4deg] rounded-2xl border border-white/60 bg-white p-3 shadow-elevated sm:block">
                <div className="overflow-hidden rounded-xl">
                  <img
                    src={IMAGES.heroSecondary}
                    alt="Steering wheel and dashboard during a calm driving lesson"
                    className="h-24 w-full object-cover"
                  />
                </div>
                <div className="mt-2 px-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                    Lesson 04
                  </div>
                  <div className="text-xs font-semibold text-ink-900">Road awareness & mirrors</div>
                </div>
              </div>

              {/* Stats badge */}
              <div className="absolute -right-2 bottom-24 hidden rotate-[3deg] rounded-2xl border border-white/60 bg-white px-4 py-3 shadow-elevated sm:block">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                  Students this year
                </div>
                <div className="display-font text-2xl font-extrabold text-ink-900">1,240+</div>
                <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Confidently on the road
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Trust({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-ink-100 bg-white/70 px-3 py-2 text-[11px] font-semibold text-ink-700 shadow-soft backdrop-blur">
      <span className="text-navy-700">{icon}</span>
      <span className="truncate">{label}</span>
    </div>
  );
}
