import { useEffect, useState } from 'react';
import { Save, Loader2, Clock, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BusinessHour } from '../../types';
import { classNames, weekdayName } from '../../lib/utils';

function trimTime(t: string) {
  return t.length >= 5 ? t.slice(0, 5) : t;
}

function padTime(t: string) {
  return t.length === 5 ? `${t}:00` : t;
}

export function BusinessHoursAdmin() {
  const [hours, setHours] = useState<BusinessHour[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('business_hours')
          .select('*')
          .order('weekday');
        if (error) throw error;
        const rows = (data as BusinessHour[]) ?? [];
        // Ensure all 7 days exist locally for editing — missing days are shown as closed.
        const filled: BusinessHour[] = [];
        for (let i = 0; i < 7; i++) {
          const found = rows.find((r) => r.weekday === i);
          filled.push(
            found ?? {
              id: `__new_${i}`,
              weekday: i,
              is_open: false,
              start_time: '09:00:00',
              end_time: '17:00:00',
            }
          );
        }
        setHours(filled);
      } catch (err: any) {
        setError(err?.message ?? 'Could not load business hours.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const update = (weekday: number, patch: Partial<BusinessHour>) => {
    setHours((prev) => prev.map((h) => (h.weekday === weekday ? { ...h, ...patch } : h)));
  };

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      for (const h of hours) {
        const payload = {
          weekday: h.weekday,
          is_open: h.is_open,
          start_time: padTime(h.start_time),
          end_time: padTime(h.end_time),
        };
        if (h.id.startsWith('__new_')) {
          const { data, error } = await supabase
            .from('business_hours')
            .insert(payload)
            .select()
            .single();
          if (error) throw error;
          if (data) {
            setHours((prev) =>
              prev.map((x) => (x.weekday === h.weekday ? (data as BusinessHour) : x))
            );
          }
        } else {
          const { error } = await supabase
            .from('business_hours')
            .update(payload)
            .eq('id', h.id);
          if (error) throw error;
        }
      }
      setSavedAt(new Date());
    } catch (err: any) {
      setError(err?.message ?? 'Could not save business hours.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-ink-100 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Weekly availability
            </div>
            <h3 className="display-font text-lg font-bold text-ink-900">Business hours</h3>
            <p className="mt-1 text-xs text-ink-500">
              Open/closed days and times that drive your booking availability.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {savedAt && (
              <span className="text-xs text-emerald-700">
                Saved {savedAt.toLocaleTimeString()}
              </span>
            )}
            <button onClick={save} disabled={saving || loading} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save changes
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="border-b border-rose-200 bg-rose-50 px-6 py-3 text-sm text-rose-700">
            <AlertCircle className="mr-2 inline h-4 w-4" />
            {error}
          </div>
        )}

        <div className="divide-y divide-ink-100">
          {loading ? (
            Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="px-6 py-4">
                <div className="h-6 w-1/3 rounded bg-ink-100 shimmer" />
                <div className="mt-2 h-9 w-2/3 rounded bg-ink-100 shimmer" />
              </div>
            ))
          ) : (
            hours.map((h) => (
              <div
                key={h.weekday}
                className="grid grid-cols-1 items-center gap-4 px-6 py-4 sm:grid-cols-12"
              >
                <div className="flex items-center gap-3 sm:col-span-4">
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-ink-50 text-ink-700">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-ink-900">{weekdayName(h.weekday)}</div>
                    <div className="text-xs text-ink-500">
                      {h.is_open ? `${trimTime(h.start_time)} – ${trimTime(h.end_time)}` : 'Closed'}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <button
                    onClick={() => update(h.weekday, { is_open: !h.is_open })}
                    className={classNames(
                      'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-all',
                      h.is_open
                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200 hover:bg-emerald-100'
                        : 'bg-ink-100 text-ink-700 hover:bg-ink-200'
                    )}
                  >
                    <span
                      className={classNames(
                        'inline-block h-2 w-2 rounded-full',
                        h.is_open ? 'bg-emerald-500' : 'bg-ink-400'
                      )}
                    />
                    {h.is_open ? 'Open' : 'Closed'}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:col-span-5">
                  <div>
                    <label className="label-field" htmlFor={`hours-${h.weekday}-start`}>Start</label>
                    <input
                      id={`hours-${h.weekday}-start`}
                      type="time"
                      disabled={!h.is_open}
                      value={trimTime(h.start_time)}
                      onChange={(e) => update(h.weekday, { start_time: padTime(e.target.value) })}
                      className="input-field disabled:opacity-50"
                    />
                  </div>
                  <div>
                    <label className="label-field" htmlFor={`hours-${h.weekday}-end`}>End</label>
                    <input
                      id={`hours-${h.weekday}-end`}
                      type="time"
                      disabled={!h.is_open}
                      value={trimTime(h.end_time)}
                      onChange={(e) => update(h.weekday, { end_time: padTime(e.target.value) })}
                      className="input-field disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
