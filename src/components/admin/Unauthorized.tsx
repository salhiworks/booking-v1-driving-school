import { Link } from 'react-router-dom';
import { ShieldAlert, LogOut, ArrowLeft } from 'lucide-react';
import { Logo } from '../ui/Logo';

interface UnauthorizedProps {
  email: string;
  onSignOut: () => void;
}

export function Unauthorized({ email, onSignOut }: UnauthorizedProps) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink-50 p-6">
      <div className="w-full max-w-lg rounded-3xl border border-ink-100 bg-white p-8 shadow-elevated">
        <div className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="text-xs font-semibold text-ink-500 hover:text-ink-900">
            <ArrowLeft className="mr-1 inline-block h-3 w-3" /> Back to website
          </Link>
        </div>

        <div className="mt-6 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <ShieldAlert className="h-6 w-6" />
        </div>

        <h1 className="display-font mt-4 text-2xl font-extrabold tracking-tight text-ink-900">
          You are signed in, but you are not authorized as an admin.
        </h1>
        <p className="mt-2 text-sm text-ink-600">
          The account <span className="font-semibold text-ink-900">{email}</span> isn't listed
          in our staff directory. If you believe this is a mistake, please contact your driving
          school administrator to be added.
        </p>

        <div className="mt-6 flex gap-2">
          <button onClick={onSignOut} className="btn-secondary">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <Link to="/" className="btn-ghost">
            Continue to website
          </Link>
        </div>
      </div>
    </div>
  );
}
