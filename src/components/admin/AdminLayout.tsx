import { useState } from 'react';
import {
  LayoutDashboard,
  CalendarCheck2,
  CarFront,
  Clock,
  CalendarX2,
  Settings,
  LogOut,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Logo } from '../ui/Logo';
import { classNames } from '../../lib/utils';

export type AdminTab =
  | 'overview'
  | 'appointments'
  | 'services'
  | 'hours'
  | 'blocked'
  | 'settings';

const TABS: { id: AdminTab; label: string; icon: any; description: string }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, description: 'Daily snapshot & stats' },
  { id: 'appointments', label: 'Appointments', icon: CalendarCheck2, description: 'Manage lesson bookings' },
  { id: 'services', label: 'Lessons', icon: CarFront, description: 'Driving lessons catalog' },
  { id: 'hours', label: 'Business hours', icon: Clock, description: 'Weekly availability' },
  { id: 'blocked', label: 'Blocked dates', icon: CalendarX2, description: 'Days off & closures' },
  { id: 'settings', label: 'Business settings', icon: Settings, description: 'School information' },
];

interface AdminLayoutProps {
  tab: AdminTab;
  setTab: (t: AdminTab) => void;
  email: string;
  onSignOut: () => void;
  children: React.ReactNode;
  businessName?: string;
}

export function AdminLayout({
  tab,
  setTab,
  email,
  onSignOut,
  children,
  businessName,
}: AdminLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = TABS.find((t) => t.id === tab) ?? TABS[0];

  const select = (id: AdminTab) => {
    setTab(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-ink-50">
      {/* Sidebar */}
      <aside
        className={classNames(
          'fixed inset-y-0 left-0 z-40 w-72 flex-none border-r border-ink-100 bg-white shadow-soft transition-transform duration-200 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between px-5 pt-5">
            <Logo name={businessName ?? 'DriveWell'} />
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 text-ink-700 lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="px-5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            Admin workspace
          </div>

          <nav className="mt-5 flex-1 space-y-1 px-3">
            {TABS.map((t) => {
              const isActive = t.id === tab;
              return (
                <button
                  key={t.id}
                  onClick={() => select(t.id)}
                  className={classNames(
                    'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all',
                    isActive
                      ? 'bg-navy-900 text-white shadow-card'
                      : 'text-ink-700 hover:bg-ink-100 hover:text-ink-900'
                  )}
                >
                  <span
                    className={classNames(
                      'grid h-8 w-8 place-items-center rounded-lg transition-colors',
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'bg-ink-100 text-ink-700 group-hover:bg-white'
                    )}
                  >
                    <t.icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{t.label}</span>
                    <span
                      className={classNames(
                        'block truncate text-[11px] font-normal',
                        isActive ? 'text-white/70' : 'text-ink-500'
                      )}
                    >
                      {t.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-ink-100 p-4">
            <Link
              to="/"
              target="_blank"
              className="mb-2 inline-flex w-full items-center justify-between rounded-xl border border-ink-200 px-3 py-2 text-xs font-semibold text-ink-700 transition-colors hover:bg-ink-100"
            >
              View public site
              <ExternalLink className="h-3 w-3" />
            </Link>
            <div className="rounded-xl bg-ink-50 p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-ink-500">
                Signed in
              </div>
              <div className="mt-1 truncate text-sm font-semibold text-ink-900">{email}</div>
              <button
                onClick={onSignOut}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-ink-800 shadow-soft transition-all hover:shadow-card"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink-950/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Main */}
      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-ink-100 bg-white/90 px-5 py-4 backdrop-blur sm:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="grid h-10 w-10 place-items-center rounded-xl border border-ink-200 text-ink-700 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              {businessName ?? 'Driving school'} workspace
            </div>
            <h1 className="display-font truncate text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
              {active.label}
            </h1>
          </div>
        </header>

        <main className="px-5 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
