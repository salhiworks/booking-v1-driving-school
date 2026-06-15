// Centralized image URLs so they're easy to swap later.
// Sourced from Unsplash (public photos). All depict safe driving lesson and
// professional driving school contexts — no racing, accidents, or reckless driving.

export const IMAGES = {
  hero:
    'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=2000&q=80', // student driving with instructor — calm, daylight
  heroSecondary:
    'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1400&q=80', // dashboard / steering wheel
  about:
    'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1600&q=80', // instructor explaining lesson plan
  aboutPortrait:
    'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?auto=format&fit=crop&w=900&q=80', // calm road / driving lesson
  bookingAccent:
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1400&q=80', // open road, scenic
  trust:
    'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1400&q=80', // car interior
  serviceFallback:
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80',
} as const;

// Niche-specific service imagery, keyed by lowercase keyword matches in the service name.
const SERVICE_IMAGE_LIBRARY: { keywords: string[]; url: string }[] = [
  {
    keywords: ['beginner', 'first', 'intro', 'learner'],
    url: 'https://images.unsplash.com/photo-1542362567-b07e54358753?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['standard', 'lesson', 'regular'],
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['highway', 'freeway', 'motorway'],
    url: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['parking', 'parallel', 'reverse'],
    url: 'https://images.unsplash.com/photo-1469295085789-1e60e26b6a45?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['road test', 'test prep', 'exam'],
    url: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['assessment', 'evaluation', 'consult'],
    url: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['night', 'evening'],
    url: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['refresher', 'advanced', 'defensive'],
    url: 'https://images.unsplash.com/photo-1485463611174-f302f6a5c1c9?auto=format&fit=crop&w=1200&q=80',
  },
];

export function imageForService(name: string): string {
  const lower = name.toLowerCase();
  for (const entry of SERVICE_IMAGE_LIBRARY) {
    if (entry.keywords.some((k) => lower.includes(k))) {
      return entry.url;
    }
  }
  return IMAGES.serviceFallback;
}
