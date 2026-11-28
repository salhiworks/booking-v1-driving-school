import { addMinutes } from 'date-fns';
import {
  BlockedDate,
  BookedSlot,
  BusinessHour,
  BusinessSettings,
  Service,
  TimeSlot,
} from '../types';
import {
  combineDateAndTime,
  formatTimeLabel,
  toDateString,
} from './utils';
import { businessNow } from './businessTime';

interface GenerateSlotsInput {
  date: Date;
  service: Service;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: BookedSlot[];
  settings: BusinessSettings | null;
  now?: Date;
}

export function generateAvailableSlots({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  now = businessNow(settings?.time_zone),
}: GenerateSlotsInput): TimeSlot[] {
  if (!service) return [];

  const dateStr = toDateString(date);

  // Blocked dates short-circuit
  const isBlocked = blockedDates.some((b) => b.blocked_date === dateStr);
  if (isBlocked) return [];

  // Business hours for the chosen weekday
  const weekday = date.getDay();
  const hours = businessHours.find((h) => h.weekday === weekday);
  if (!hours || !hours.is_open) return [];

  const slotInterval = settings?.slot_interval_minutes ?? 30;
  const noticeHours = settings?.booking_notice_hours ?? 2;
  const duration = service.duration_minutes;

  const dayStart = combineDateAndTime(dateStr, hours.start_time);
  const dayEnd = combineDateAndTime(dateStr, hours.end_time);

  const earliestAllowed = addMinutes(now, noticeHours * 60);

  const existing = appointments
    .filter((a) => a.appointment_date === dateStr && a.status !== 'cancelled')
    .map((a) => ({
      start: combineDateAndTime(a.appointment_date, a.start_time),
      end: combineDateAndTime(a.appointment_date, a.end_time),
    }));

  const slots: TimeSlot[] = [];
  let cursor = new Date(dayStart);

  while (true) {
    const slotEnd = addMinutes(cursor, duration);
    if (slotEnd.getTime() > dayEnd.getTime()) break;

    if (cursor.getTime() >= earliestAllowed.getTime()) {
      const overlaps = existing.some(
        (e) => cursor.getTime() < e.end.getTime() && slotEnd.getTime() > e.start.getTime()
      );
      if (!overlaps) {
        slots.push({
          start: new Date(cursor),
          end: new Date(slotEnd),
          label: formatTimeLabel(cursor),
        });
      }
    }

    cursor = addMinutes(cursor, slotInterval);
    if (cursor.getTime() > dayEnd.getTime()) break;
  }

  return slots;
}
