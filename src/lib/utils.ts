import { format, parse } from 'date-fns';

export function classNames(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDuration(minutes: number) {
  if (!minutes) return '—';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (remaining === 0) return `${hours} hr`;
  return `${hours} hr ${remaining} min`;
}

export function formatDateLong(date: Date) {
  return format(date, 'EEEE, MMMM d, yyyy');
}

export function formatDateShort(date: Date) {
  return format(date, 'MMM d, yyyy');
}

export function formatTimeLabel(date: Date) {
  return format(date, 'h:mm a');
}

export function toDateString(date: Date) {
  return format(date, 'yyyy-MM-dd');
}

export function toTimeString(date: Date) {
  return format(date, 'HH:mm:ss');
}

// Combine a "yyyy-MM-dd" date string and "HH:mm" or "HH:mm:ss" time string into a real Date object.
export function combineDateAndTime(dateStr: string, timeStr: string) {
  const safeTime = timeStr.length === 5 ? `${timeStr}:00` : timeStr;
  return parse(`${dateStr} ${safeTime}`, 'yyyy-MM-dd HH:mm:ss', new Date());
}

export function parseTimeOnDate(date: Date, timeStr: string) {
  const dateStr = toDateString(date);
  return combineDateAndTime(dateStr, timeStr);
}

export function timeStringToMinutes(timeStr: string) {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + (m || 0);
}

export function minutesToTimeString(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:00`;
}

export function weekdayName(index: number) {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][index];
}

export function weekdayShort(index: number) {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][index];
}

export function statusColor(status: string) {
  switch (status) {
    case 'confirmed':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    case 'pending':
      return 'bg-sun-50 text-sun-800 border-sun-200';
    case 'cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    case 'completed':
      return 'bg-navy-50 text-navy-800 border-navy-200';
    default:
      return 'bg-ink-100 text-ink-700 border-ink-200';
  }
}

export function isSameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
