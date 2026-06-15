import { useState } from 'react';
import {
  Database,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { missingEnvKeys } from '../../lib/config';
import { classNames } from '../../lib/utils';

interface SupabaseSetupBannerProps {
  variant?: 'public' | 'admin';
  className?: string;
}

const ENV_SNIPPET = `VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-anon-key`;

export function SupabaseSetupBanner({ variant = 'public', className }: SupabaseSetupBannerProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ENV_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // no-op
    }
  };

  return (
    <div className={classNames('container-page', className)}>
      <div
        role="status"
        className="relative overflow-hidden rounded-2xl border border-sun-200/80 bg-gradient-to-br from-sun-50 via-white to-white shadow-card"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-sun-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-navy-100/40 blur-3xl" />

        <div className="relative flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
          <div className="flex flex-1 items-start gap-3 sm:items-center">
            <div className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-navy-900 text-sun-300 shadow-card">
              <Database className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-sun-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-900">
                  <Sparkles className="h-3 w-3" /> Preview mode
                </span>
                <span className="text-xs font-semibold text-ink-900 sm:text-sm">
                  Supabase isn't connected yet
                </span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-ink-700 sm:text-[13px]">
                You're viewing the website with safe demo data so you can explore the design.
                {variant === 'admin'
                  ? ' Connect Supabase to enable real admin sign in, appointment management, and live editing.'
                  : ' Connect Supabase to enable real services, bookings, business hours, and admin data.'}
              </p>
            </div>
          </div>

          <div className="flex flex-none items-center gap-2 sm:flex-col sm:items-end">
            <button
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3.5 py-2 text-xs font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-navy-800 hover:shadow-elevated"
            >
              {open ? 'Hide setup' : 'How to connect'}
              {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="relative border-t border-sun-200/70 bg-white/70 backdrop-blur animate-slide-up">
            <div className="grid grid-cols-1 gap-5 px-5 py-5 sm:px-6 lg:grid-cols-5 lg:gap-8">
              <ol className="lg:col-span-3 space-y-3 text-sm text-ink-700">
                <Step
                  index={1}
                  title="Open your Supabase project"
                  body={
                    <>
                      Head to{' '}
                      <a
                        href="https://supabase.com/dashboard"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-navy-800 underline-offset-2 hover:underline"
                      >
                        supabase.com/dashboard
                        <ExternalLink className="h-3 w-3" />
                      </a>{' '}
                      and select (or create) the project for this driving school.
                    </>
                  }
                />
                <Step
                  index={2}
                  title="Copy the Project URL and anon key"
                  body={
                    <>
                      In your Supabase project, go to{' '}
                      <span className="font-semibold text-ink-900">
                        Settings → API
                      </span>
                      , then copy the{' '}
                      <span className="font-semibold text-ink-900">Project URL</span> and the{' '}
                      <span className="font-semibold text-ink-900">anon public key</span>.
                    </>
                  }
                />
                <Step
                  index={3}
                  title="Add them to your .env file"
                  body={
                    <>
                      Paste both values into the{' '}
                      <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[11px] font-semibold text-ink-900">
                        .env
                      </code>{' '}
                      file at the project root, then restart{' '}
                      <code className="rounded bg-ink-100 px-1.5 py-0.5 text-[11px] font-semibold text-ink-900">
                        npm run dev
                      </code>
                      .
                    </>
                  }
                />
              </ol>

              <div className="lg:col-span-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                  .env snippet
                </div>
                <div className="mt-2 overflow-hidden rounded-xl border border-ink-200 bg-ink-950 shadow-card">
                  <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-ink-300">
                    <span>.env</span>
                    <button
                      onClick={copy}
                      className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-[10px] font-semibold text-white hover:bg-white/20"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto px-3 py-3 text-[11px] leading-relaxed text-emerald-200">
{ENV_SNIPPET}
                  </pre>
                </div>
                {missingEnvKeys.length > 0 && (
                  <div className="mt-2 text-[11px] text-ink-500">
                    Missing:{' '}
                    {missingEnvKeys.map((k) => (
                      <code
                        key={k}
                        className="mr-1 inline-block rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700"
                      >
                        {k}
                      </code>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Step({ index, title, body }: { index: number; title: string; body: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-navy-900 text-[11px] font-bold text-white">
        {index}
      </span>
      <div className="min-w-0">
        <div className="text-[13px] font-semibold text-ink-900">{title}</div>
        <div className="mt-0.5 text-[12px] leading-relaxed text-ink-600">{body}</div>
      </div>
    </li>
  );
}
