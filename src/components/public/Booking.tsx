import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  addDays,
  addMonths,
  endOfMonth,
  isBefore,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  NotebookPen,
  Phone,
  User,
} from 'lucide-react';
import {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../../types';
import {
  classNames,
  formatCurrency,
  formatDateLong,
  formatDuration,
  isSameDay,
  toDateString,
  toTimeString,
} from '../../lib/utils';
import { generateAvailableSlots } from '../../lib/availability';
import { Spinner } from '../ui/Spinner';
import { supabase } from '../../lib/supabase';
import { isSupabaseConfigured } from '../../lib/config';
import {
  DEFAULT_TIME_ZONE,
  businessNow,
  businessToday,
  resolveTimeZone,
} from '../../lib/businessTime';

interface BookingProps {
  services: Service[];
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  settings: BusinessSettings | null;
  initialService: Service | null;
  onBookingComplete: (data: BookingSummary) => void;
  /** The public catalog/settings could not be loaded (never replaced by demo data); "missing" = no tables yet. */
  loadError?: false | 'missing' | 'error';
  onRetryLoad?: () => void;
}

export interface BookingSummary {
  service: Service;
  date: Date;
  start: Date;
  end: Date;
  fullName: string;
  email: string;
  phone: string;
  notes: string;
  businessSettings: BusinessSettings | null;
}

const STEPS = [
  { id: 1, label: 'Choose lesson' },
  { id: 2, label: 'Pick date & time' },
  { id: 3, label: 'Your details' },
];

export function Booking({
  services,
  businessHours,
  blockedDates,
  settings,
  initialService,
  onBookingComplete,
  loadError,
  onRetryLoad,
}: BookingProps) {
  // The business's time zone; null = booking shows a setup message instead of times.
  const timeZone = resolveTimeZone(settings);
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(initialService);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [appointmentsForDay, setAppointmentsForDay] = useState<BookedSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [busyVersion, setBusyVersion] = useState(0);
  // An error never means "all free": the time slots are replaced by a message.
  const [busyError, setBusyError] = useState<'missing' | 'error' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    notes: '',
  });
  const [formErrors, setFormErrors] = useState<Partial<typeof form>>({});

  useEffect(() => {
    if (initialService) {
      setSelectedService(initialService);
      setStep(2);
      // Smooth scroll to booking section
      requestAnimationFrame(() => {
        const el = document.getElementById('booking');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [initialService]);

  // Reset slot when date or service changes
  useEffect(() => {
    setSelectedSlot(null);
  }, [selectedDate, selectedService]);

  // Fetch the day's busy times when the date changes. Visitors cannot read appointments;
  // get_booked_slots returns pending and confirmed times without personal data. If it
  // fails, no times are shown (see busyError).
  useEffect(() => {
    let cancelled = false;
    async function fetchForDay() {
      if (!selectedDate) return;
      setBusyError(null);
      if (!isSupabaseConfigured) {
        setAppointmentsForDay([]);
        return;
      }
      setLoadingSlots(true);
      try {
        const dateStr = toDateString(selectedDate);
        const { data, error } = await supabase.rpc('get_booked_slots', { p_from: dateStr, p_to: dateStr });
        if (!cancelled) {
          if (error) {
            setAppointmentsForDay([]);
            setBusyError(error.code === 'PGRST202' || error.code === '42883' ? 'missing' : 'error');
          } else {
            setAppointmentsForDay(
              ((data as BookedSlot[] | null) ?? []).map((row) => ({
                appointment_date: row.appointment_date,
                start_time: row.start_time,
                end_time: row.end_time,
              }))
            );
          }
        }
      } catch {
        if (!cancelled) setBusyError('error');
      } finally {
        if (!cancelled) setLoadingSlots(false);
      }
    }
    fetchForDay();
    return () => {
      cancelled = true;
    };
  }, [selectedDate, busyVersion]);

  const slots: TimeSlot[] = useMemo(() => {
    if (!selectedService || !selectedDate || !timeZone || busyError) return [];
    return generateAvailableSlots({
      date: selectedDate,
      service: selectedService,
      businessHours,
      blockedDates,
      appointments: appointmentsForDay,
      settings,
      now: businessNow(timeZone),
    });
  }, [selectedService, selectedDate, businessHours, blockedDates, appointmentsForDay, settings, timeZone, busyError]);

  // Shown instead of the time slots when they can't be trusted.
  const slotsNotice: ReactNode = !timeZone ? (
    <BookingNotice
      title={settings?.time_zone === undefined ? DATABASE_UPDATE_TITLE : "Online booking isn't set up yet."}
      detail={
        settings?.time_zone === undefined
          ? DATABASE_UPDATE_DETAIL
          : 'Site owner: choose your business time zone in the dashboard Settings.'
      }
    />
  ) : busyError === 'missing' ? (
    <BookingNotice title={DATABASE_UPDATE_TITLE} detail={DATABASE_UPDATE_DETAIL} />
  ) : busyError === 'error' ? (
    <BookingNotice
      title="We couldn't load the available times. Please try again."
      onRetry={() => setBusyVersion((v) => v + 1)}
    />
  ) : null;

  const canGoNext =
    (step === 1 && !!selectedService) ||
    (step === 2 && !!selectedDate && !!selectedSlot) ||
    step === 3;

  const validateForm = () => {
    const errs: Partial<typeof form> = {};
    if (!form.fullName.trim()) errs.fullName = 'Required';
    if (!form.email.trim()) errs.email = 'Required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email';
    if (!form.phone.trim()) errs.phone = 'Required';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      if (!isSupabaseConfigured) {
        // Demo mode — do not call Supabase. Show the success screen so the design is reviewable.
        await new Promise((r) => setTimeout(r, 350));
      } else {
        const { error } = await supabase.from('appointments').insert({
          full_name: form.fullName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          service_id: selectedService.id,
          appointment_date: toDateString(selectedDate),
          start_time: toTimeString(selectedSlot.start),
          end_time: toTimeString(selectedSlot.end),
          status: 'pending',
          notes: form.notes.trim() || null,
        });

        if (error) {
          if (error.code === '23P01') {
            // Someone booked this time first: refresh busy times, back to time selection, keep the details.
            setSubmitError(error.message || 'That time was just booked. Please choose another time.');
            setSelectedSlot(null);
            setBusyVersion((v) => v + 1);
            setStep(2);
          } else {
            setSubmitError(error.message || 'Could not submit booking. Please try again.');
          }
          return;
        }
      }

      onBookingComplete({
        service: selectedService,
        date: selectedDate,
        start: selectedSlot.start,
        end: selectedSlot.end,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        notes: form.notes.trim(),
        businessSettings: settings,
      });
    } catch (err: any) {
      setSubmitError(err?.message ?? 'Could not submit booking. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="booking" className="relative py-20 sm:py-28">
      {/* Background accents */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white via-ink-50/40 to-white" />
      <div className="pointer-events-none absolute right-0 top-20 -z-10 hidden h-72 w-72 rounded-full bg-navy-100/40 blur-3xl lg:block" />

      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-navy-900 px-3 py-1 text-xs font-semibold text-white">
            <CalendarDays className="h-3.5 w-3.5" />
            Book a lesson
          </div>
          <h2 className="display-font mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
            Reserve your driving session in{' '}
            <span className="text-navy-800">three calm steps</span>.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-600">
            Choose your lesson, pick a time that suits you, and share a few details. We confirm
            every booking with a friendly call or email.
          </p>
        </div>

        <div className="mx-auto mt-12 max-w-5xl">
          <div className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-elevated">
            <StepIndicator step={step} />

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Main step content */}
              <div className="lg:col-span-8 lg:border-r lg:border-ink-100">
                <div className="px-6 py-8 sm:px-10 sm:py-10">
                  {loadError === 'missing' && (
                    <BookingNotice
                      title="Online booking isn't set up yet."
                      detail="Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor."
                    />
                  )}
                  {loadError === 'error' && (
                    <BookingNotice
                      title="We couldn't load the available times. Please try again."
                      onRetry={onRetryLoad}
                    />
                  )}
                  {!loadError && step === 1 && (
                    <ServicePicker
                      services={services}
                      selected={selectedService}
                      onSelect={setSelectedService}
                    />
                  )}
                  {!loadError && step === 2 && selectedService && (
                    <DateTimePicker
                      service={selectedService}
                      selectedDate={selectedDate}
                      setSelectedDate={setSelectedDate}
                      selectedSlot={selectedSlot}
                      setSelectedSlot={setSelectedSlot}
                      slots={slots}
                      loading={loadingSlots}
                      blockedDates={blockedDates}
                      businessHours={businessHours}
                      noticeHours={settings?.booking_notice_hours ?? 2}
                      timeZone={timeZone ?? DEFAULT_TIME_ZONE}
                      notice={submitError}
                      slotsNotice={slotsNotice}
                    />
                  )}
                  {!loadError && step === 3 && (
                    <DetailsForm
                      form={form}
                      setForm={setForm}
                      errors={formErrors}
                      submitError={submitError}
                    />
                  )}
                </div>
              </div>

              {/* Summary */}
              <aside className="bg-gradient-to-b from-ink-50/60 to-white lg:col-span-4">
                <div className="px-6 py-8 sm:px-8 sm:py-10">
                  <BookingSummaryPanel
                    service={selectedService}
                    date={selectedDate}
                    slot={selectedSlot}
                    settings={settings}
                  />
                </div>
              </aside>
            </div>

            {/* Footer actions */}
            <div className="flex items-center justify-between gap-4 border-t border-ink-100 bg-white px-6 py-5 sm:px-10">
              <button
                onClick={() => {
                  setSubmitError(null);
                  setStep((s) => Math.max(1, s - 1));
                }}
                disabled={step === 1}
                className="btn-ghost"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              {step < 3 ? (
                <button
                  onClick={() => {
                    setSubmitError(null);
                    setStep((s) => Math.min(3, s + 1));
                  }}
                  disabled={!canGoNext}
                  className="btn-primary"
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-primary min-w-[180px]"
                >
                  {submitting ? (
                    <>
                      <Spinner className="h-4 w-4" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      Confirm booking
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StepIndicator({ step }: { step: number }) {
  return (
    <div className="border-b border-ink-100 bg-white px-6 py-5 sm:px-10">
      <ol className="flex items-center gap-4 sm:gap-6">
        {STEPS.map((s, idx) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <li key={s.id} className="flex flex-1 items-center gap-3">
              <div
                className={classNames(
                  'flex h-9 w-9 flex-none items-center justify-center rounded-full text-sm font-bold transition-all',
                  done
                    ? 'bg-emerald-500 text-white'
                    : active
                      ? 'bg-navy-900 text-white shadow-card'
                      : 'bg-ink-100 text-ink-500'
                )}
              >
                {done ? <CheckCircle2 className="h-5 w-5" /> : s.id}
              </div>
              <div className="hidden min-w-0 flex-1 sm:block">
                <div
                  className={classNames(
                    'text-[11px] font-semibold uppercase tracking-wider',
                    active ? 'text-navy-900' : done ? 'text-emerald-700' : 'text-ink-400'
                  )}
                >
                  Step {s.id}
                </div>
                <div
                  className={classNames(
                    'truncate text-sm font-semibold',
                    active || done ? 'text-ink-900' : 'text-ink-500'
                  )}
                >
                  {s.label}
                </div>
              </div>
              {idx < STEPS.length - 1 && (
                <div
                  className={classNames(
                    'hidden h-px flex-1 sm:block',
                    step > s.id ? 'bg-emerald-300' : 'bg-ink-200'
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function ServicePicker({
  services,
  selected,
  onSelect,
}: {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  return (
    <div>
      <h3 className="display-font text-xl font-bold text-ink-900">Choose your driving lesson</h3>
      <p className="mt-1 text-sm text-ink-600">
        Pick the lesson that matches your stage. You can always adjust at confirmation.
      </p>

      <div className="mt-6 space-y-3">
        {services.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink-200 bg-ink-50/60 p-6 text-center text-sm text-ink-600">
            No active driving lessons available right now. Please check back soon.
          </div>
        )}
        {services.map((service) => {
          const isSelected = selected?.id === service.id;
          return (
            <button
              key={service.id}
              onClick={() => onSelect(service)}
              className={classNames(
                'group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all',
                isSelected
                  ? 'border-navy-900 bg-navy-900/[0.03] shadow-card'
                  : 'border-ink-200 bg-white hover:border-ink-300 hover:shadow-soft'
              )}
            >
              <div
                className={classNames(
                  'flex h-6 w-6 flex-none items-center justify-center rounded-full border-2 transition-colors',
                  isSelected ? 'border-navy-900 bg-navy-900' : 'border-ink-300 bg-white'
                )}
              >
                {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <div className="font-semibold text-ink-900">{service.name}</div>
                  <div className="text-xs font-medium text-ink-500">
                    {formatDuration(service.duration_minutes)} session
                  </div>
                </div>
                {service.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-ink-600">{service.description}</p>
                )}
              </div>
              <div className="flex-none text-right">
                <div className="text-base font-extrabold text-ink-900">
                  {formatCurrency(service.price)}
                </div>
                <div className="text-[11px] text-ink-500">per lesson</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* An existing database created with an earlier version of the guide's SQL. */
const DATABASE_UPDATE_TITLE = 'Online booking needs a database update.';
const DATABASE_UPDATE_DETAIL =
  'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.';

/* Setup or loading problem, shown where the time slots (or the booking flow) would be. */
function BookingNotice({
  title,
  detail,
  onRetry,
}: {
  title: string;
  detail?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed border-ink-200 bg-ink-50/60 p-8 text-center text-sm text-ink-600">
      <div className="font-semibold text-ink-900">{title}</div>
      {detail && <div className="mt-1 text-xs text-ink-500">{detail}</div>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-xl bg-navy-900 px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-navy-800"
        >
          Try again
        </button>
      )}
    </div>
  );
}

function DateTimePicker({
  service,
  selectedDate,
  setSelectedDate,
  selectedSlot,
  setSelectedSlot,
  slots,
  loading,
  blockedDates,
  businessHours,
  noticeHours,
  timeZone,
  notice,
  slotsNotice,
}: {
  service: Service;
  selectedDate: Date | null;
  setSelectedDate: (d: Date) => void;
  selectedSlot: TimeSlot | null;
  setSelectedSlot: (s: TimeSlot) => void;
  slots: TimeSlot[];
  loading: boolean;
  blockedDates: BlockedDate[];
  businessHours: BusinessHour[];
  noticeHours: number;
  timeZone: string;
  notice?: string | null;
  slotsNotice: ReactNode;
}) {
  const [month, setMonth] = useState<Date>(startOfMonth(businessToday(timeZone)));
  const today = businessToday(timeZone);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfMonth(month);
    const out: Date[] = [];
    let cursor = start;
    while (cursor.getTime() <= end.getTime() || out.length % 7 !== 0) {
      out.push(cursor);
      cursor = addDays(cursor, 1);
      if (out.length > 42) break;
    }
    return out;
  }, [month]);

  const isDayDisabled = (d: Date) => {
    if (isBefore(d, today)) return true;
    if (blockedDates.some((b) => b.blocked_date === toDateString(d))) return true;
    const hours = businessHours.find((h) => h.weekday === d.getDay());
    if (!hours || !hours.is_open) return true;
    return false;
  };

  return (
    <div>
      <h3 className="display-font text-xl font-bold text-ink-900">Pick a date & time</h3>
      <p className="mt-1 text-sm text-ink-600">
        Showing real availability for{' '}
        <span className="font-semibold text-ink-900">{service.name}</span>. Bookings require at
        least {noticeHours} hour{noticeHours === 1 ? '' : 's'} of notice.
      </p>

      {notice && (
        <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {notice}
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Calendar */}
        <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMonth(addMonths(month, -1))}
              aria-label="Previous month"
              disabled={isSameMonth(month, today)}
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 bg-white text-ink-700 transition-all hover:border-ink-300 hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <div className="display-font font-bold text-ink-900">
              {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </div>
            <button
              onClick={() => setMonth(addMonths(month, 1))}
              aria-label="Next month"
              className="grid h-9 w-9 place-items-center rounded-full border border-ink-200 bg-white text-ink-700 transition-all hover:border-ink-300 hover:shadow-soft"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-ink-400">
            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
              <div key={i} className="py-1">
                {d}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {days.map((d) => {
              const disabled = isDayDisabled(d);
              const inMonth = isSameMonth(d, month);
              const selected = selectedDate && isSameDay(d, selectedDate);
              const isToday = isSameDay(d, today);
              return (
                <button
                  key={d.toISOString()}
                  disabled={disabled}
                  onClick={() => setSelectedDate(d)}
                  className={classNames(
                    'relative aspect-square rounded-xl text-sm font-medium transition-all',
                    !inMonth && 'text-ink-300',
                    inMonth && !disabled && !selected && 'text-ink-800 hover:bg-ink-100',
                    disabled && 'cursor-not-allowed text-ink-300 line-through opacity-60',
                    selected && 'bg-navy-900 text-white shadow-card',
                    isToday && !selected && 'ring-1 ring-inset ring-navy-200'
                  )}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        <div className="rounded-2xl border border-ink-100 bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                Available times
              </div>
              <div className="display-font mt-0.5 text-base font-bold text-ink-900">
                {selectedDate ? formatDateLong(selectedDate) : 'Select a date'}
              </div>
            </div>
            <Clock className="h-5 w-5 text-ink-400" />
          </div>

          <div className="mt-4 min-h-[200px]">
            {slotsNotice ? (
              slotsNotice
            ) : !selectedDate ? (
              <div className="grid place-items-center rounded-xl bg-ink-50 p-8 text-center text-sm text-ink-500">
                Pick a date on the calendar to see available time slots.
              </div>
            ) : loading ? (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-10 rounded-xl bg-ink-100 shimmer" />
                ))}
              </div>
            ) : slots.length === 0 ? (
              <div className="grid place-items-center rounded-xl border border-dashed border-ink-200 bg-ink-50/60 p-8 text-center text-sm text-ink-600">
                No available time slots on this day. Try another date.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {slots.map((slot) => {
                  const selected = selectedSlot?.start.getTime() === slot.start.getTime();
                  return (
                    <button
                      key={slot.start.toISOString()}
                      onClick={() => setSelectedSlot(slot)}
                      className={classNames(
                        'rounded-xl border px-3 py-2.5 text-sm font-semibold transition-all',
                        selected
                          ? 'border-navy-900 bg-navy-900 text-white shadow-card'
                          : 'border-ink-200 bg-white text-ink-800 hover:border-navy-300 hover:bg-navy-50'
                      )}
                    >
                      {slot.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailsForm({
  form,
  setForm,
  errors,
  submitError,
}: {
  form: { fullName: string; email: string; phone: string; notes: string };
  setForm: (f: typeof form) => void;
  errors: Partial<typeof form>;
  submitError: string | null;
}) {
  const update = (key: keyof typeof form, value: string) => setForm({ ...form, [key]: value });

  return (
    <div>
      <h3 className="display-font text-xl font-bold text-ink-900">Your details</h3>
      <p className="mt-1 text-sm text-ink-600">
        We use these to confirm your driving lesson and coordinate pickup.
      </p>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label-field" htmlFor="booking-name">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              id="booking-name"
              type="text"
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              placeholder="Alex Carter"
              className="input-field pl-10"
            />
          </div>
          {errors.fullName && <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>}
        </div>

        <div>
          <label className="label-field" htmlFor="booking-email">Email</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              id="booking-email"
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="alex@example.com"
              className="input-field pl-10"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
        </div>

        <div>
          <label className="label-field" htmlFor="booking-phone">Phone</label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <input
              id="booking-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => update('phone', e.target.value)}
              placeholder="(555) 123-4567"
              className="input-field pl-10"
            />
          </div>
          {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
        </div>

        <div className="sm:col-span-2">
          <label className="label-field" htmlFor="booking-notes">Notes (optional)</label>
          <div className="relative">
            <NotebookPen className="pointer-events-none absolute left-3 top-4 h-4 w-4 text-ink-400" />
            <textarea
              id="booking-notes"
              rows={3}
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder="Pickup address, prior driving experience, or questions for your instructor"
              className="input-field pl-10 resize-none"
            />
          </div>
        </div>
      </div>

      {submitError && (
        <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {submitError}
        </div>
      )}

      <div className="mt-6 flex items-start gap-3 rounded-xl bg-ink-50 p-4 text-xs text-ink-600">
        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-emerald-600" />
        Your booking will be marked as pending until our team confirms it by phone or email,
        usually within a few hours.
      </div>
    </div>
  );
}

function BookingSummaryPanel({
  service,
  date,
  slot,
  settings,
}: {
  service: Service | null;
  date: Date | null;
  slot: TimeSlot | null;
  settings: BusinessSettings | null;
}) {
  return (
    <div>
      <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
        Lesson summary
      </div>
      <h4 className="display-font mt-1 text-lg font-bold text-ink-900">
        {service ? service.name : 'Pick your lesson'}
      </h4>

      <div className="mt-5 space-y-3 text-sm">
        <SummaryRow
          icon={<Clock className="h-4 w-4" />}
          label="Duration"
          value={service ? formatDuration(service.duration_minutes) : '—'}
        />
        <SummaryRow
          icon={<CalendarDays className="h-4 w-4" />}
          label="Date"
          value={date ? formatDateLong(date) : 'Not selected'}
        />
        <SummaryRow
          icon={<Clock className="h-4 w-4" />}
          label="Time"
          value={slot ? `${slot.label}` : 'Not selected'}
        />
      </div>

      <div className="my-6 hairline" />

      <div className="flex items-baseline justify-between">
        <span className="text-sm text-ink-600">Lesson total</span>
        <span className="display-font text-2xl font-extrabold text-ink-900">
          {service ? formatCurrency(service.price) : '—'}
        </span>
      </div>
      <p className="mt-1 text-[11px] text-ink-500">
        Final amount confirmed at lesson confirmation. No charge until your instructor confirms.
      </p>

      {settings?.business_address && (
        <div className="mt-6 flex items-start gap-2 rounded-xl border border-ink-100 bg-white p-3 text-xs text-ink-600 shadow-soft">
          <MapPin className="mt-0.5 h-4 w-4 flex-none text-navy-700" />
          <div>
            <div className="font-semibold text-ink-900">Driving school</div>
            <div>{settings.business_address}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="flex items-center gap-2 text-ink-500">
        {icon}
        {label}
      </span>
      <span className="text-right font-semibold text-ink-900">{value}</span>
    </div>
  );
}
