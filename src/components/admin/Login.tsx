import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { Logo } from '../ui/Logo';
import { Spinner } from '../ui/Spinner';
import { IMAGES } from '../../lib/images';

interface LoginProps {
  onSubmit: (email: string, password: string) => Promise<void>;
}

export function Login({ onSubmit }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(email, password);
    } catch (err: any) {
      setError(err?.message ?? 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left: form */}
      <div className="relative flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-10 flex items-center justify-between">
            <Logo />
            <Link
              to="/"
              className="text-xs font-semibold text-ink-500 hover:text-ink-900"
            >
              ← Back to website
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Staff & instructor portal
          </div>
          <h1 className="display-font mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            Sign in to manage your driving school
          </h1>
          <p className="mt-2 text-sm text-ink-600">
            Manage appointments, lessons, instructors' availability, and business settings.
          </p>

          <form onSubmit={handle} className="mt-8 space-y-4">
            <div>
              <label className="label-field" htmlFor="admin-email">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="you@drivingschool.com"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="label-field" htmlFor="admin-password">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
                <input
                  id="admin-password"
                  type={show ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 pr-12"
                  placeholder="••••••••"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-ink-500 hover:bg-ink-100"
                  aria-label={show ? 'Hide password' : 'Show password'}
                >
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? (
                <>
                  <Spinner className="h-4 w-4" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-xs text-ink-500">
            Staff access is granted by the driving school administrator. If you need access,
            contact your office manager.
          </p>
        </div>
      </div>

      {/* Right: visual */}
      <div className="relative hidden overflow-hidden lg:block">
        <img
          src={IMAGES.about}
          alt="Driving instructor and student preparing for a calm lesson"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-navy-900/85 via-navy-900/55 to-ink-950/85" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur">
            DriveWell admin
          </div>
          <div className="max-w-md">
            <h2 className="display-font text-4xl font-extrabold leading-tight">
              A premium control center for your driving school.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-200">
              Track upcoming sessions, manage student bookings, edit lessons, set availability,
              and keep your driving school running calmly — all in one polished workspace.
            </p>
            <div className="mt-8 flex items-center gap-3 text-xs text-ink-300">
              <span className="inline-block h-2 w-2 rounded-full bg-emerald-400" />
              Live booking system · Real-time availability
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
