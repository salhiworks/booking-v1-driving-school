import { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CalendarCheck2,
  CheckCircle2,
  CarFront,
  TrendingUp,
  ArrowUpRight,
  AlertCircle,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Appointment, Service } from '../../types';
import {
  formatDateLong,
  formatTimeLabel,
  combineDateAndTime,
  statusColor,
  classNames,
  formatCurrency,
  toDateString,
} from '../../lib/utils';
import { businessToday, parseDateKey } from '../../lib/businessTime';

interface OverviewProps {
  onJumpTab?: (tab: 'appointments' | 'services') => void;
  /** The business time zone; null (invalid setting) falls back to the device date. */
  timeZone?: string | null;
}

export function Overview({ onJumpTab, timeZone }: OverviewProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const [a, s] = await Promise.all([
          supabase.from('appointments').select('*').order('appointment_date', { ascending: true }),
          supabase.from('services').select('*'),
        ]);
        if (a.error) throw a.error;
        if (s.error) throw s.error;
        setAppointments((a.data as Appointment[]) ?? []);
        setServices((s.data as Service[]) ?? []);
      } catch (err: any) {
        setError(err?.message ?? 'Unable to load overview');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const today = useMemo(
    () => toDateString(timeZone ? businessToday(timeZone) : new Date()),
    [timeZone]
  );
  const stats = useMemo(() => {
    const upcoming = appointments.filter(
      (a) =>
        a.appointment_date >= today &&
        a.status !== 'cancelled' &&
        a.status !== 'completed'
    );
    const pending = appointments.filter((a) => a.status === 'pending');
    const completed = appointments.filter((a) => a.status === 'completed');
    const activeServices = services.filter((s) => s.is_active);
    const revenue = completed.reduce((sum, a) => {
      const svc = services.find((s) => s.id === a.service_id);
      return sum + (svc?.price ?? 0);
    }, 0);
    return { upcoming, pending, completed, activeServices, revenue };
  }, [appointments, services, today]);

  const next7Days = useMemo(() => {
    const start = parseDateKey(today);
    return stats.upcoming
      .filter((a) => {
        const d = combineDateAndTime(a.appointment_date, a.start_time);
        const diff = (d.getTime() - start.getTime()) / 86_400_000;
        return diff >= 0 && diff <= 7;
      })
      .slice(0, 6);
  }, [stats.upcoming, today]);

  const recentPending = useMemo(
    () => stats.pending.slice(0, 5),
    [stats.pending]
  );

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mr-2 inline h-4 w-4" />
          {error}
        </div>
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        <Stat
          loading={loading}
          icon={<CalendarClock className="h-5 w-5" />}
          label="Upcoming"
          value={stats.upcoming.length}
          accent="navy"
          trend="Confirmed & pending"
        />
        <Stat
          loading={loading}
          icon={<AlertCircle className="h-5 w-5" />}
          label="Pending review"
          value={stats.pending.length}
          accent="sun"
          trend="Awaiting confirmation"
          onClick={() => onJumpTab?.('appointments')}
        />
        <Stat
          loading={loading}
          icon={<CheckCircle2 className="h-5 w-5" />}
          label="Completed"
          value={stats.completed.length}
          accent="emerald"
          trend="All-time lessons"
        />
        <Stat
          loading={loading}
          icon={<CarFront className="h-5 w-5" />}
          label="Active lessons"
          value={stats.activeServices.length}
          accent="indigo"
          trend={`${services.length} total in catalog`}
          onClick={() => onJumpTab?.('services')}
        />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upcoming list */}
        <div className="card lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Next 7 days
              </div>
              <h3 className="display-font text-base font-bold text-ink-900">Upcoming lessons</h3>
            </div>
            <button
              onClick={() => onJumpTab?.('appointments')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy-800 hover:text-navy-900"
            >
              View all
              <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>
          <div className="divide-y divide-ink-100">
            {loading ? (
              <SkeletonRows />
            ) : next7Days.length === 0 ? (
              <EmptyState
                title="No lessons scheduled this week"
                body="Confirmed and pending lessons in the next 7 days will appear here."
              />
            ) : (
              next7Days.map((a) => {
                const svc = services.find((s) => s.id === a.service_id);
                const start = combineDateAndTime(a.appointment_date, a.start_time);
                return (
                  <div key={a.id} className="flex items-center gap-4 px-5 py-3.5">
                    <div className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-ink-50 text-ink-700">
                      <CalendarCheck2 className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                        <span className="truncate font-semibold text-ink-900">{a.full_name}</span>
                        <span className="text-xs text-ink-500">
                          {svc?.name ?? 'Lesson'}
                        </span>
                      </div>
                      <div className="text-xs text-ink-500">
                        {formatDateLong(start)} · {formatTimeLabel(start)}
                      </div>
                    </div>
                    <span
                      className={classNames(
                        'badge border capitalize',
                        statusColor(a.status)
                      )}
                    >
                      {a.status}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Pending side */}
        <div className="card overflow-hidden">
          <div className="border-b border-ink-100 px-5 py-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Needs attention
            </div>
            <h3 className="display-font text-base font-bold text-ink-900">Pending requests</h3>
          </div>
          <div className="divide-y divide-ink-100">
            {loading ? (
              <SkeletonRows count={3} />
            ) : recentPending.length === 0 ? (
              <EmptyState title="All caught up" body="No pending booking requests right now." />
            ) : (
              recentPending.map((a) => {
                const svc = services.find((s) => s.id === a.service_id);
                return (
                  <div key={a.id} className="px-5 py-3.5">
                    <div className="flex items-center justify-between">
                      <div className="font-semibold text-ink-900">{a.full_name}</div>
                      <span className={classNames('badge border', statusColor(a.status))}>
                        {a.status}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-ink-500">
                      {svc?.name ?? 'Lesson'} · {a.appointment_date} at {a.start_time.slice(0, 5)}
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-ink-500">
                      <span>{a.email}</span>
                      <span className="h-1 w-1 rounded-full bg-ink-300" />
                      <span>{a.phone}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-navy-700 to-ink-900 text-sun-300">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Lifetime lesson revenue
            </div>
            <div className="display-font text-xl font-extrabold text-ink-900">
              {formatCurrency(stats.revenue)}
            </div>
          </div>
        </div>
        <div className="text-xs text-ink-500">
          Based on {stats.completed.length} completed driving lesson
          {stats.completed.length === 1 ? '' : 's'}.
        </div>
      </div>
    </div>
  );
}

const accentClasses: Record<string, { bg: string; text: string; icon: string }> = {
  navy: { bg: 'bg-navy-50', text: 'text-navy-900', icon: 'bg-navy-900 text-white' },
  sun: { bg: 'bg-sun-50', text: 'text-sun-900', icon: 'bg-sun-300 text-ink-900' },
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-900', icon: 'bg-emerald-600 text-white' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-900', icon: 'bg-ink-900 text-white' },
};

function Stat({
  icon,
  label,
  value,
  accent,
  trend,
  onClick,
  loading,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent: 'navy' | 'sun' | 'emerald' | 'indigo';
  trend?: string;
  onClick?: () => void;
  loading?: boolean;
}) {
  const styles = accentClasses[accent];
  return (
    <button
      onClick={onClick}
      className={classNames(
        'card group flex flex-col items-start gap-3 p-5 text-left transition-all',
        onClick && 'hover:-translate-y-0.5 hover:shadow-elevated'
      )}
    >
      <div className="flex w-full items-center justify-between">
        <div className={classNames('grid h-10 w-10 place-items-center rounded-xl', styles.icon)}>
          {icon}
        </div>
        {onClick && (
          <span className="rounded-full bg-ink-50 px-2 py-1 text-[10px] font-semibold text-ink-600 group-hover:bg-ink-100">
            View
          </span>
        )}
      </div>
      <div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">{label}</div>
        <div className="display-font mt-0.5 text-3xl font-extrabold text-ink-900">
          {loading ? <span className="inline-block h-7 w-12 rounded bg-ink-100 shimmer" /> : value}
        </div>
        {trend && <div className="mt-1 text-[11px] text-ink-500">{trend}</div>}
      </div>
    </button>
  );
}

function SkeletonRows({ count = 5 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-3.5">
          <div className="h-11 w-11 rounded-xl bg-ink-100 shimmer" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/2 rounded bg-ink-100 shimmer" />
            <div className="h-3 w-1/3 rounded bg-ink-100 shimmer" />
          </div>
          <div className="h-5 w-16 rounded-full bg-ink-100 shimmer" />
        </div>
      ))}
    </>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-5 py-10 text-center">
      <div className="display-font text-sm font-bold text-ink-900">{title}</div>
      <div className="mt-1 text-xs text-ink-500">{body}</div>
    </div>
  );
}
