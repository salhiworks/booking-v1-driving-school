import { ShieldCheck, Car, Route, GraduationCap, Heart } from 'lucide-react';
import { IMAGES } from '../../lib/images';

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Calm, certified instructors',
    body: 'Every instructor is fully certified, background-checked, and trained to teach with patience and clarity.',
  },
  {
    icon: Car,
    title: 'Dual-control vehicles',
    body: 'Modern, well-maintained learner cars with dual controls keep every lesson safe and confidence-building.',
  },
  {
    icon: Route,
    title: 'Personalised lesson plans',
    body: 'Lessons are structured around your pace, your goals, and the routes you actually drive in real life.',
  },
  {
    icon: GraduationCap,
    title: 'Road test preparation',
    body: 'Mock road tests, examiner-style routes, and practical feedback prepare you for test day with confidence.',
  },
];

export function About() {
  return (
    <section id="about" className="relative py-20 sm:py-28">
      <div className="container-page">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Image column */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-6 gap-4">
              <div className="col-span-4 overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-elevated">
                <img
                  src={IMAGES.about}
                  alt="Certified driving instructor reviewing a lesson plan with a student before a driving lesson"
                  className="aspect-[4/5] h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="col-span-2 flex flex-col gap-4">
                <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card">
                  <img
                    src={IMAGES.aboutPortrait}
                    alt="Calm suburban road during a driving lesson"
                    className="aspect-square h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-ink-900 p-5 text-white shadow-elevated">
                  <div className="pointer-events-none absolute inset-0 opacity-40 bg-mesh-dark" />
                  <div className="relative">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-navy-200">
                      Pass rate
                    </div>
                    <div className="display-font mt-1 text-3xl font-extrabold">96%</div>
                  </div>
                  <div className="relative mt-4 text-[11px] leading-snug text-navy-100">
                    Of our test-ready students passed their road test on the first or second
                    attempt last year.
                  </div>
                </div>
              </div>
            </div>

            {/* Floating quote */}
            <div className="absolute -bottom-6 left-4 right-4 hidden rounded-2xl border border-white/60 bg-white p-4 shadow-elevated md:left-8 md:right-auto md:block md:max-w-sm">
              <div className="flex items-center gap-2 text-sun-500">
                {Array.from({ length: 5 }).map((_, i) => (
                  <span key={i} className="text-sm">★</span>
                ))}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-700">
                “My instructor turned what felt impossible into a calm, achievable routine. I
                passed my road test in eight weeks.”
              </p>
              <div className="mt-3 flex items-center gap-2 text-xs text-ink-500">
                <Heart className="h-3.5 w-3.5 text-rose-500" />
                Maya · Beginner student, 2025
              </div>
            </div>
          </div>

          {/* Copy column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-sun-50 px-3 py-1 text-xs font-semibold text-sun-800">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-sun-500" />
              Why students choose us
            </div>
            <h2 className="display-font mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
              A premium driving school built around{' '}
              <span className="text-navy-800">calm, careful learning</span>.
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-600">
              We believe great drivers are made through structured practice, patient
              instruction, and steady real-world experience. Our certified instructors
              focus on safe habits, road awareness, and confidence — never pressure.
            </p>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {VALUES.map(({ icon: Icon, title, body }) => (
                <div
                  key={title}
                  className="group rounded-2xl border border-ink-100 bg-white p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-card"
                >
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-800 transition-colors group-hover:bg-navy-900 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="font-semibold text-ink-900">{title}</div>
                  <div className="mt-1 text-sm leading-relaxed text-ink-600">{body}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
