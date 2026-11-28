import {
  Appointment,
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service,
} from '../types';

const NOW = new Date().toISOString();

export const DEMO_SETTINGS: BusinessSettings = {
  id: 'demo-settings',
  business_name: 'DriveWell Driving School',
  business_email: 'hello@drivewell.school',
  business_phone: '(555) 123-4567',
  business_address: '200 Maple Avenue, Suite 4, Riverside',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: 'America/New_York',
  created_at: NOW,
};

export const DEMO_SERVICES: Service[] = [
  {
    id: 'demo-beginner',
    name: 'Beginner Driving Lesson',
    description:
      'A calm, structured first time behind the wheel — vehicle controls, basic maneuvers, mirrors, and confidence-building road awareness.',
    duration_minutes: 60,
    price: 70,
    is_active: true,
    created_at: NOW,
  },
  {
    id: 'demo-standard',
    name: 'Standard Driving Lesson',
    description:
      'A full driving lesson on familiar city routes. Lane discipline, intersections, and steady real-world practice with a certified instructor.',
    duration_minutes: 90,
    price: 95,
    is_active: true,
    created_at: NOW,
  },
  {
    id: 'demo-highway',
    name: 'Highway Driving Lesson',
    description:
      'Build confidence on multi-lane roads. Merging, lane changes, safe following distances, and calm pace control with expert guidance.',
    duration_minutes: 90,
    price: 110,
    is_active: true,
    created_at: NOW,
  },
  {
    id: 'demo-parking',
    name: 'Parallel Parking Lesson',
    description:
      'Master parallel parking, reverse parking, and tight spot maneuvers in a quiet practice area with patient, step-by-step instruction.',
    duration_minutes: 60,
    price: 75,
    is_active: true,
    created_at: NOW,
  },
  {
    id: 'demo-test-prep',
    name: 'Road Test Preparation',
    description:
      'Examiner-style mock road test on real routes, full feedback, and a focused review of the skills examiners look for on test day.',
    duration_minutes: 90,
    price: 120,
    is_active: true,
    created_at: NOW,
  },
  {
    id: 'demo-assessment',
    name: 'Driving Assessment Session',
    description:
      'A friendly assessment for new students. We review your current driving skills, identify priorities, and build a personalised lesson plan.',
    duration_minutes: 45,
    price: 55,
    is_active: true,
    created_at: NOW,
  },
];

export const DEMO_BUSINESS_HOURS: BusinessHour[] = [
  { id: 'demo-h-0', weekday: 0, is_open: false, start_time: '09:00:00', end_time: '17:00:00' },
  { id: 'demo-h-1', weekday: 1, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-2', weekday: 2, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-3', weekday: 3, is_open: true, start_time: '08:00:00', end_time: '18:00:00' },
  { id: 'demo-h-4', weekday: 4, is_open: true, start_time: '08:00:00', end_time: '19:00:00' },
  { id: 'demo-h-5', weekday: 5, is_open: true, start_time: '08:00:00', end_time: '19:00:00' },
  { id: 'demo-h-6', weekday: 6, is_open: true, start_time: '09:00:00', end_time: '15:00:00' },
];

export const DEMO_BLOCKED_DATES: BlockedDate[] = [];

export const DEMO_APPOINTMENTS: Appointment[] = [];
