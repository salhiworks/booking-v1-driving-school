import { CalendarCheck2, ClipboardList, MapPinned, Car } from 'lucide-react';

const STEPS = [
  {
    icon: ClipboardList,
    title: 'Pick your lesson',
    body: 'Choose the driving lesson that matches your stage — from first time behind the wheel to road test preparation.',
  },
  {
    icon: CalendarCheck2,
    title: 'Choose your time',
    body: 'See live instructor availability based on real business hours and pick the slot that works for you.',
  },
  {
    icon: Car,
    title: 'Meet your instructor',
    body: 'We confirm your booking by phone or email. Your instructor arrives in a dual-control learner vehicle, ready to teach.',
  },
  {
    icon: MapPinned,
    title: 'Practice with confidence',
    body: 'Each lesson is structured and calm, with personalised feedback so you build skill, awareness, and confidence.',
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative py-20 sm:py-24">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-600" />
            How it works
          </div>
          <h2 className="display-font mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            Booking your driving lesson is{' '}
            <span className="text-navy-800">simple and structured</span>.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-600">
            A clear four-step process — designed to feel calm, professional, and supportive
            from the first click to your first lesson.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, idx) => (
            <div
              key={step.title}
              className="group relative overflow-hidden rounded-2xl border border-ink-100 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:shadow-elevated"
            >
              <div className="absolute right-4 top-4 text-[44px] font-extrabold leading-none text-ink-100 transition-colors group-hover:text-navy-100">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-navy-900 to-ink-900 text-sun-300 shadow-soft">
                <step.icon className="h-5 w-5" />
              </div>
              <h3 className="display-font text-lg font-bold text-ink-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{step.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
