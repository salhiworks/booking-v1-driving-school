import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Mail,
  Phone,
  Search,
  Filter,
  StickyNote,
  CheckCircle2,
  XCircle,
  Clock,
  Loader2,
  CalendarCheck2,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Appointment, AppointmentStatus, Service } from '../../types';
import {
  classNames,
  combineDateAndTime,
  formatDateLong,
  formatTimeLabel,
  statusColor,
} from '../../lib/utils';

const STATUS_FILTERS: { id: 'all' | AppointmentStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

export function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'all' | AppointmentStatus>('all');
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [a, s] = await Promise.all([
        supabase
          .from('appointments')
          .select('*')
          .order('appointment_date', { ascending: false })
          .order('start_time', { ascending: false }),
        supabase.from('services').select('*'),
      ]);
      if (a.error) throw a.error;
      if (s.error) throw s.error;
      setAppointments((a.data as Appointment[]) ?? []);
      setServices((s.data as Service[]) ?? []);
    } catch (err: any) {
      setError(err?.message ?? 'Could not load appointments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setBusyId(id);
    try {
      const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
      if (error) {
        // The status stays as it was; an overlap with another booking is refused by the database.
        setError(error.code === '23P01' ? 'This time overlaps another booking.' : error.message || 'Could not update appointment.');
        return;
      }
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } catch (err: any) {
      setError(err?.message ?? 'Could not update appointment.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = useMemo(() => {
    let list = appointments;
    if (statusFilter !== 'all') list = list.filter((a) => a.status === statusFilter);
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (a) =>
          a.full_name.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q)
      );
    }
    return list;
  }, [appointments, statusFilter, query]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: appointments.length };
    for (const a of appointments) map[a.status] = (map[a.status] ?? 0) + 1;
    return map;
  }, [appointments]);

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5 rounded-2xl border border-ink-100 bg-white p-1 shadow-soft">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setStatusFilter(f.id)}
                className={classNames(
                  'inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all',
                  active
                    ? 'bg-navy-900 text-white shadow-card'
                    : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
                )}
              >
                {f.label}
                <span
                  className={classNames(
                    'rounded-full px-1.5 py-0.5 text-[10px]',
                    active ? 'bg-white/15 text-white' : 'bg-ink-100 text-ink-600'
                  )}
                >
                  {counts[f.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or phone"
            className="input-field pl-10 sm:w-80"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="hidden border-b border-ink-100 bg-ink-50/60 px-5 py-3 text-[11px] font-semibold uppercase tracking-wider text-ink-500 lg:grid lg:grid-cols-12 lg:gap-4">
          <div className="lg:col-span-3">Student</div>
          <div className="lg:col-span-3">Lesson</div>
          <div className="lg:col-span-2">When</div>
          <div className="lg:col-span-2">Contact</div>
          <div className="lg:col-span-2 text-right">Status</div>
        </div>

        <div className="divide-y divide-ink-100">
          {loading ? (
            <div className="flex items-center justify-center py-16 text-ink-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading appointments…
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-ink-50 text-ink-500">
                <CalendarCheck2 className="h-6 w-6" />
              </div>
              <div className="display-font text-base font-bold text-ink-900">
                No appointments found
              </div>
              <div className="mt-1 text-xs text-ink-500">
                Try a different filter or search term.
              </div>
            </div>
          ) : (
            filtered.map((a) => (
              <AppointmentRow
                key={a.id}
                appointment={a}
                service={services.find((s) => s.id === a.service_id) ?? null}
                onStatus={(status) => updateStatus(a.id, status)}
                busy={busyId === a.id}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function AppointmentRow({
  appointment,
  service,
  onStatus,
  busy,
}: {
  appointment: Appointment;
  service: Service | null;
  onStatus: (s: AppointmentStatus) => void;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const start = combineDateAndTime(appointment.appointment_date, appointment.start_time);
  const end = combineDateAndTime(appointment.appointment_date, appointment.end_time);

  return (
    <div className="px-5 py-4">
      <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <div className="font-semibold text-ink-900">{appointment.full_name}</div>
          <div className="text-xs text-ink-500">{formatDateLong(start).split(',')[0]}</div>
        </div>
        <div className="lg:col-span-3">
          <div className="font-medium text-ink-800">{service?.name ?? '—'}</div>
          <div className="text-xs text-ink-500">{service ? `${service.duration_minutes} min` : ''}</div>
        </div>
        <div className="lg:col-span-2">
          <div className="flex items-center gap-1.5 text-sm text-ink-800">
            <CalendarDays className="h-3.5 w-3.5 text-ink-400" />
            {appointment.appointment_date}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-500">
            <Clock className="h-3.5 w-3.5" />
            {formatTimeLabel(start)} — {formatTimeLabel(end)}
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="flex items-center gap-1.5 text-xs text-ink-700">
            <Mail className="h-3 w-3 text-ink-400" />
            <span className="truncate">{appointment.email}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-ink-700">
            <Phone className="h-3 w-3 text-ink-400" />
            <span>{appointment.phone}</span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 lg:col-span-2">
          <span
            className={classNames(
              'badge border capitalize',
              statusColor(appointment.status)
            )}
          >
            {appointment.status}
          </span>
          <button
            onClick={() => setOpen((v) => !v)}
            className="rounded-full bg-ink-100 px-3 py-1 text-[11px] font-semibold text-ink-700 hover:bg-ink-200"
          >
            {open ? 'Hide' : 'Manage'}
          </button>
        </div>
      </div>

      {open && (
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-2xl border border-ink-100 bg-ink-50/60 p-4 sm:grid-cols-2 animate-slide-up">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Update status
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <StatusButton
                current={appointment.status}
                target="confirmed"
                onClick={() => onStatus('confirmed')}
                disabled={busy}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                label="Confirm"
                color="emerald"
              />
              <StatusButton
                current={appointment.status}
                target="completed"
                onClick={() => onStatus('completed')}
                disabled={busy}
                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                label="Mark complete"
                color="navy"
              />
              <StatusButton
                current={appointment.status}
                target="pending"
                onClick={() => onStatus('pending')}
                disabled={busy}
                icon={<Clock className="h-3.5 w-3.5" />}
                label="Reset to pending"
                color="sun"
              />
              <StatusButton
                current={appointment.status}
                target="cancelled"
                onClick={() => onStatus('cancelled')}
                disabled={busy}
                icon={<XCircle className="h-3.5 w-3.5" />}
                label="Cancel"
                color="rose"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              <StickyNote className="h-3.5 w-3.5" />
              Notes
            </div>
            <div className="mt-2 rounded-xl bg-white p-3 text-sm text-ink-700 shadow-soft">
              {appointment.notes ?? <span className="text-ink-400">No notes added.</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatusButton({
  target,
  current,
  onClick,
  icon,
  label,
  color,
  disabled,
}: {
  target: AppointmentStatus;
  current: AppointmentStatus;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  color: 'emerald' | 'navy' | 'sun' | 'rose';
  disabled?: boolean;
}) {
  const active = target === current;
  const colors: Record<string, string> = {
    emerald: 'bg-emerald-600 hover:bg-emerald-700 text-white',
    navy: 'bg-navy-900 hover:bg-navy-800 text-white',
    sun: 'bg-sun-300 hover:bg-sun-400 text-ink-900',
    rose: 'bg-rose-600 hover:bg-rose-700 text-white',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled || active}
      className={classNames(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold shadow-soft transition-all',
        colors[color],
        (disabled || active) && 'cursor-not-allowed opacity-60'
      )}
    >
      {icon}
      {active ? 'Current' : label}
    </button>
  );
}
