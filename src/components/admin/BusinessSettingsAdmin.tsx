import { useEffect, useState } from 'react';
import { Save, Loader2, Building2, Mail, Phone, MapPin, Clock4, Bell, Globe } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { BusinessSettings } from '../../types';
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../lib/businessTime';

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed';

interface SettingsForm {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  time_zone: string;
}

const EMPTY: SettingsForm = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: DEFAULT_TIME_ZONE,
};

interface Props {
  onUpdated?: (s: BusinessSettings) => void;
}

export function BusinessSettingsAdmin({ onUpdated }: Props) {
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [form, setForm] = useState<SettingsForm>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  // The saved time zone (not the unsaved select value) drives the reminder; no row = the default.
  const [savedZone, setSavedZone] = useState<string | null>(null);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(() => {
    try {
      return localStorage.getItem(TZ_REMINDER_KEY) === '1';
    } catch {
      return false;
    }
  });

  function dismissTzReminder() {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1');
    } catch {
      // Storage unavailable: hide it for this visit only.
    }
  }

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('business_settings')
          .select('*')
          .limit(1)
          .maybeSingle();
        if (error) throw error;
        if (data) {
          const s = data as BusinessSettings;
          setSettings(s);
          setForm({
            business_name: s.business_name ?? '',
            business_email: s.business_email ?? '',
            business_phone: s.business_phone ?? '',
            business_address: s.business_address ?? '',
            slot_interval_minutes: s.slot_interval_minutes ?? 30,
            booking_notice_hours: s.booking_notice_hours ?? 2,
            time_zone: s.time_zone ?? DEFAULT_TIME_ZONE,
          });
        }
        setSavedZone(data ? (data as BusinessSettings).time_zone ?? null : DEFAULT_TIME_ZONE);
      } catch (err: any) {
        setError(err?.message ?? 'Could not load settings.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const update = <K extends keyof SettingsForm>(k: K, v: SettingsForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (settings) {
        const { data, error } = await supabase
          .from('business_settings')
          .update(form)
          .eq('id', settings.id)
          .select()
          .single();
        if (error) throw error;
        if (data) {
          setSettings(data as BusinessSettings);
          onUpdated?.(data as BusinessSettings);
        }
      } else {
        const { data, error } = await supabase
          .from('business_settings')
          .insert(form)
          .select()
          .single();
        if (error) throw error;
        if (data) {
          setSettings(data as BusinessSettings);
          onUpdated?.(data as BusinessSettings);
        }
      }
      setSavedZone(form.time_zone);
      setSavedAt(new Date());
    } catch (err: any) {
      setError(err?.message ?? 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card p-10 text-center text-ink-500">
        <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
        Loading settings…
      </div>
    );
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card overflow-hidden lg:col-span-7">
          <div className="border-b border-ink-100 px-6 py-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Driving school information
            </div>
            <h3 className="display-font text-lg font-bold text-ink-900">Business details</h3>
            <p className="mt-1 text-xs text-ink-500">
              Shown on your public website, footer, and confirmation screens.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-field" htmlFor="settings-name">Driving School Name</label>
              <IconInput icon={<Building2 className="h-4 w-4" />}>
                <input
                  id="settings-name"
                  required
                  type="text"
                  value={form.business_name}
                  onChange={(e) => update('business_name', e.target.value)}
                  placeholder="DriveWell Driving School"
                  className="input-field pl-10"
                />
              </IconInput>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-email">Driving School Email</label>
              <IconInput icon={<Mail className="h-4 w-4" />}>
                <input
                  id="settings-email"
                  required
                  type="email"
                  value={form.business_email}
                  onChange={(e) => update('business_email', e.target.value)}
                  placeholder="hello@drivewell.school"
                  className="input-field pl-10"
                />
              </IconInput>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-phone">Driving School Phone</label>
              <IconInput icon={<Phone className="h-4 w-4" />}>
                <input
                  id="settings-phone"
                  required
                  type="tel"
                  value={form.business_phone}
                  onChange={(e) => update('business_phone', e.target.value)}
                  placeholder="(555) 123-4567"
                  className="input-field pl-10"
                />
              </IconInput>
            </div>
            <div className="sm:col-span-2">
              <label className="label-field" htmlFor="settings-address">Driving School Address</label>
              <IconInput icon={<MapPin className="h-4 w-4" />}>
                <input
                  id="settings-address"
                  required
                  type="text"
                  value={form.business_address}
                  onChange={(e) => update('business_address', e.target.value)}
                  placeholder="200 Maple Avenue, Suite 4, Riverside"
                  className="input-field pl-10"
                />
              </IconInput>
            </div>
          </div>
        </div>

        <div className="card overflow-hidden lg:col-span-5">
          <div className="border-b border-ink-100 px-6 py-5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
              Booking behaviour
            </div>
            <h3 className="display-font text-lg font-bold text-ink-900">Slot rules</h3>
            <p className="mt-1 text-xs text-ink-500">
              How available time slots are generated for students.
            </p>
          </div>
          <div className="space-y-4 p-6">
            <div>
              <label className="label-field" htmlFor="settings-slot-interval">Slot interval (minutes)</label>
              <IconInput icon={<Clock4 className="h-4 w-4" />}>
                <input
                  id="settings-slot-interval"
                  required
                  type="number"
                  min={5}
                  step={5}
                  value={form.slot_interval_minutes}
                  onChange={(e) => update('slot_interval_minutes', Number(e.target.value))}
                  className="input-field pl-10"
                />
              </IconInput>
              <p className="mt-1 text-[11px] text-ink-500">
                Time between two consecutive bookable slots.
              </p>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-booking-notice">Booking notice (hours)</label>
              <IconInput icon={<Bell className="h-4 w-4" />}>
                <input
                  id="settings-booking-notice"
                  required
                  type="number"
                  min={0}
                  step={1}
                  value={form.booking_notice_hours}
                  onChange={(e) => update('booking_notice_hours', Number(e.target.value))}
                  className="input-field pl-10"
                />
              </IconInput>
              <p className="mt-1 text-[11px] text-ink-500">
                Minimum lead time required before a student can book a lesson.
              </p>
            </div>
            <div>
              <label className="label-field" htmlFor="settings-time-zone">Time Zone</label>
              <IconInput icon={<Globe className="h-4 w-4" />}>
                <select
                  id="settings-time-zone"
                  required
                  value={form.time_zone}
                  onChange={(e) => update('time_zone', e.target.value)}
                  className="input-field pl-10"
                >
                  {timeZoneOptions(form.time_zone).map((zone) => (
                    <option key={zone} value={zone}>
                      {zone}
                    </option>
                  ))}
                </select>
              </IconInput>
              <p className="mt-1 text-[11px] text-ink-500">
                Bookings, availability and booking notice use this time zone.
              </p>
              {savedZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                <p className="mt-1 text-[11px] text-ink-500">
                  Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose
                  yours so available times and booking notice are right.{' '}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-semibold text-ink-900 hover:underline"
                  >
                    It's correct
                  </button>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="sticky bottom-4 z-10 mx-auto flex items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white px-5 py-3 shadow-elevated">
        <div role="status" className="text-xs text-ink-500">
          {savedAt ? `Saved ${savedAt.toLocaleTimeString()}` : 'Update your business details to keep your public website accurate.'}
        </div>
        <button type="submit" disabled={saving} className="btn-primary">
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
    </form>
  );
}

function IconInput({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400">
        {icon}
      </span>
      {children}
    </div>
  );
}
