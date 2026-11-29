import { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Power,
  PowerOff,
  Search,
  Clock,
  DollarSign,
  X,
  Save,
  Loader2,
  CarFront,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Service } from '../../types';
import { classNames, formatCurrency, formatDuration } from '../../lib/utils';
import { Spinner } from '../ui/Spinner';

interface ServiceForm {
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
}

const EMPTY: ServiceForm = {
  name: '',
  description: '',
  duration_minutes: 60,
  price: 70,
  is_active: true,
};

export function ServicesAdmin() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setServices((data as Service[]) ?? []);
    } catch (err: any) {
      setError(err?.message ?? 'Could not load lessons.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = services.filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggleActive = async (s: Service) => {
    setBusyId(s.id);
    try {
      const { error } = await supabase
        .from('services')
        .update({ is_active: !s.is_active })
        .eq('id', s.id);
      if (error) throw error;
      setServices((prev) =>
        prev.map((x) => (x.id === s.id ? { ...x, is_active: !s.is_active } : x))
      );
    } catch (err: any) {
      setError(err?.message ?? 'Could not update lesson.');
    } finally {
      setBusyId(null);
    }
  };

  const saveService = async (id: string | null, form: ServiceForm) => {
    if (id) {
      const { error } = await supabase.from('services').update(form).eq('id', id);
      if (error) throw error;
      setServices((prev) => prev.map((x) => (x.id === id ? { ...x, ...form } : x)));
    } else {
      const { data, error } = await supabase
        .from('services')
        .insert(form)
        .select()
        .single();
      if (error) throw error;
      if (data) setServices((prev) => [data as Service, ...prev]);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lessons"
            className="input-field pl-10 sm:w-80"
          />
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <Plus className="h-4 w-4" /> New driving lesson
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card p-5">
              <div className="h-5 w-2/3 rounded bg-ink-100 shimmer" />
              <div className="mt-2 h-4 w-full rounded bg-ink-100 shimmer" />
              <div className="mt-2 h-4 w-3/4 rounded bg-ink-100 shimmer" />
              <div className="mt-6 h-9 w-full rounded-xl bg-ink-100 shimmer" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card grid place-items-center p-16 text-center">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-ink-50 text-ink-500">
            <CarFront className="h-6 w-6" />
          </div>
          <div className="display-font mt-3 text-base font-bold text-ink-900">
            No driving lessons yet
          </div>
          <div className="mt-1 text-xs text-ink-500">
            Create your first lesson to start accepting bookings.
          </div>
          <button onClick={() => setCreating(true)} className="btn-primary mt-5">
            <Plus className="h-4 w-4" /> Add a lesson
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <div key={s.id} className="card overflow-hidden">
              <div className="flex items-start justify-between p-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="display-font truncate text-base font-bold text-ink-900">
                      {s.name}
                    </h3>
                    <span
                      className={classNames(
                        'badge border',
                        s.is_active
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-ink-100 text-ink-600 border-ink-200'
                      )}
                    >
                      {s.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-ink-600">
                    {s.description ?? 'No description'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 divide-x divide-ink-100 border-t border-ink-100 bg-ink-50/40 text-center text-xs">
                <div className="px-3 py-3">
                  <div className="flex items-center justify-center gap-1.5 text-ink-500">
                    <Clock className="h-3.5 w-3.5" />
                    Duration
                  </div>
                  <div className="mt-0.5 font-semibold text-ink-900">
                    {formatDuration(s.duration_minutes)}
                  </div>
                </div>
                <div className="px-3 py-3">
                  <div className="flex items-center justify-center gap-1.5 text-ink-500">
                    <DollarSign className="h-3.5 w-3.5" />
                    Price
                  </div>
                  <div className="mt-0.5 font-semibold text-ink-900">{formatCurrency(s.price)}</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-ink-100 px-5 py-3">
                <button
                  onClick={() => setEditing(s)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-ink-200 px-3 py-1.5 text-xs font-semibold text-ink-700 hover:bg-ink-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => toggleActive(s)}
                  disabled={busyId === s.id}
                  className={classNames(
                    'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-white shadow-soft transition-all',
                    s.is_active
                      ? 'bg-ink-700 hover:bg-ink-800'
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  )}
                >
                  {busyId === s.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : s.is_active ? (
                    <PowerOff className="h-3.5 w-3.5" />
                  ) : (
                    <Power className="h-3.5 w-3.5" />
                  )}
                  {s.is_active ? 'Deactivate' : 'Activate'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <ServiceModal
          initial={editing ? toForm(editing) : EMPTY}
          title={editing ? 'Edit driving lesson' : 'New driving lesson'}
          onClose={() => {
            setEditing(null);
            setCreating(false);
          }}
          onSave={async (form) => {
            try {
              await saveService(editing?.id ?? null, form);
              setEditing(null);
              setCreating(false);
            } catch (err: any) {
              throw err;
            }
          }}
        />
      )}
    </div>
  );
}

function toForm(s: Service): ServiceForm {
  return {
    name: s.name,
    description: s.description ?? '',
    duration_minutes: s.duration_minutes,
    price: s.price,
    is_active: s.is_active,
  };
}

function ServiceModal({
  initial,
  title,
  onClose,
  onSave,
}: {
  initial: ServiceForm;
  title: string;
  onClose: () => void;
  onSave: (f: ServiceForm) => Promise<void>;
}) {
  const [form, setForm] = useState<ServiceForm>(initial);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const update = <K extends keyof ServiceForm>(k: K, v: ServiceForm[K]) =>
    setForm({ ...form, [k]: v });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await onSave(form);
    } catch (e: any) {
      setErr(e?.message ?? 'Could not save lesson.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink-950/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-elevated animate-scale-in">
        <div className="flex items-center justify-between border-b border-ink-100 px-6 py-4">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Driving lesson
            </div>
            <h3 className="display-font text-lg font-bold text-ink-900">{title}</h3>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 text-ink-700 hover:bg-ink-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4 p-6">
          <div>
            <label className="label-field" htmlFor="service-name">Lesson name</label>
            <input
              id="service-name"
              required
              type="text"
              value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="Beginner Driving Lesson"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-field" htmlFor="service-description">Description</label>
            <textarea
              id="service-description"
              rows={3}
              value={form.description}
              onChange={(e) => update('description', e.target.value)}
              placeholder="A calm, structured first time behind the wheel — vehicle controls, basic maneuvers, and road awareness."
              className="input-field resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-field" htmlFor="service-duration">Duration (minutes)</label>
              <input
                id="service-duration"
                required
                type="number"
                min={15}
                step={15}
                value={form.duration_minutes}
                onChange={(e) => update('duration_minutes', Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-field" htmlFor="service-price">Price</label>
              <input
                id="service-price"
                required
                type="number"
                min={0}
                step={1}
                value={form.price}
                onChange={(e) => update('price', Number(e.target.value))}
                className="input-field"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-ink-200 bg-ink-50/60 p-3">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => update('is_active', e.target.checked)}
              className="h-4 w-4 accent-navy-900"
            />
            <div>
              <div className="text-sm font-semibold text-ink-900">Active on public website</div>
              <div className="text-[11px] text-ink-500">
                Inactive lessons stay visible here but won't appear in the booking flow.
              </div>
            </div>
          </label>

          {err && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {err}
            </div>
          )}

          <div className="mt-2 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <Spinner className="h-4 w-4" /> Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" /> Save lesson
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
