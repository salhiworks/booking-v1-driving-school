import { useEffect, useState } from 'react';
import { Plus, Trash2, CalendarX2, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BlockedDate } from '../../types';
import { Spinner } from '../ui/Spinner';
import { businessToday, dateKey } from '../../lib/businessTime';

export function BlockedDatesAdmin({ timeZone }: { timeZone?: string | null }) {
  const [items, setItems] = useState<BlockedDate[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .select('*')
        .order('blocked_date', { ascending: true });
      if (error) throw error;
      setItems((data as BlockedDate[]) ?? []);
    } catch (err: any) {
      setError(err?.message ?? 'Could not load blocked dates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addBlocked = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;
    setSubmitting(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('blocked_dates')
        .insert({ blocked_date: date, reason: reason.trim() || null })
        .select()
        .single();
      if (error) throw error;
      if (data) {
        setItems((prev) =>
          [...prev, data as BlockedDate].sort((a, b) =>
            a.blocked_date.localeCompare(b.blocked_date)
          )
        );
      }
      setDate('');
      setReason('');
    } catch (err: any) {
      setError(err?.message ?? 'Could not block date.');
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id: string) => {
    setBusyId(id);
    try {
      const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
      if (error) throw error;
      setItems((prev) => prev.filter((x) => x.id !== id));
    } catch (err: any) {
      setError(err?.message ?? 'Could not remove blocked date.');
    } finally {
      setBusyId(null);
    }
  };

  // The business's today (device date only if the stored time zone is invalid).
  const today = dateKey(timeZone ? businessToday(timeZone) : new Date());
  const upcoming = items.filter((i) => i.blocked_date >= today);
  const past = items.filter((i) => i.blocked_date < today);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Add form */}
      <div className="card overflow-hidden lg:col-span-5">
        <div className="border-b border-ink-100 px-6 py-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            Add closure
          </div>
          <h3 className="display-font text-lg font-bold text-ink-900">Block a date</h3>
          <p className="mt-1 text-xs text-ink-500">
            Add holidays, training days, or instructor time off. Bookings won't be allowed on
            blocked dates.
          </p>
        </div>
        <form onSubmit={addBlocked} className="space-y-4 p-6">
          <div>
            <label className="label-field" htmlFor="blocked-date">Date</label>
            <input
              id="blocked-date"
              type="date"
              required
              value={date}
              min={today}
              onChange={(e) => setDate(e.target.value)}
              className="input-field"
            />
          </div>
          <div>
            <label className="label-field" htmlFor="blocked-reason">Reason (optional)</label>
            <input
              id="blocked-reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Public holiday · Instructor training · Maintenance day"
              className="input-field"
            />
          </div>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}
          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? (
              <>
                <Spinner className="h-4 w-4" /> Adding…
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Block date
              </>
            )}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="card overflow-hidden lg:col-span-7">
        <div className="border-b border-ink-100 px-6 py-5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
            All closures
          </div>
          <h3 className="display-font text-lg font-bold text-ink-900">Blocked dates</h3>
        </div>
        <div>
          {loading ? (
            <div className="flex items-center justify-center py-16 text-ink-500">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Loading…
            </div>
          ) : items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-ink-50 text-ink-500">
                <CalendarX2 className="h-6 w-6" />
              </div>
              <div className="display-font text-base font-bold text-ink-900">
                No blocked dates yet
              </div>
              <div className="mt-1 text-xs text-ink-500">
                When you add a closure, it will appear here and on the public booking calendar.
              </div>
            </div>
          ) : (
            <div className="divide-y divide-ink-100">
              {upcoming.length > 0 && (
                <SectionLabel label={`Upcoming · ${upcoming.length}`} />
              )}
              {upcoming.map((b) => (
                <Row
                  key={b.id}
                  item={b}
                  onRemove={() => remove(b.id)}
                  busy={busyId === b.id}
                />
              ))}
              {past.length > 0 && <SectionLabel label={`Past · ${past.length}`} />}
              {past.map((b) => (
                <Row
                  key={b.id}
                  item={b}
                  onRemove={() => remove(b.id)}
                  busy={busyId === b.id}
                  faded
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ label }: { label: string }) {
  return (
    <div className="bg-ink-50/60 px-6 py-2 text-[11px] font-semibold uppercase tracking-wider text-ink-500">
      {label}
    </div>
  );
}

function Row({
  item,
  onRemove,
  busy,
  faded,
}: {
  item: BlockedDate;
  onRemove: () => void;
  busy: boolean;
  faded?: boolean;
}) {
  const formatted = new Date(item.blocked_date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  return (
    <div className={`flex items-center gap-4 px-6 py-3.5 ${faded ? 'opacity-60' : ''}`}>
      <div className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-rose-50 text-rose-700">
        <CalendarX2 className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-ink-900">{formatted}</div>
        <div className="text-xs text-ink-500">{item.reason ?? 'No reason provided'}</div>
      </div>
      <button
        onClick={onRemove}
        disabled={busy}
        className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
        Remove
      </button>
    </div>
  );
}
