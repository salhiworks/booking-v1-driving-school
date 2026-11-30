// Centralized image URLs so they're easy to swap later.
// Sourced from Unsplash (public photos). All depict safe driving lesson and
// professional driving school contexts — no racing, accidents, or reckless driving.

export const IMAGES = {
  hero:
    'https://images.unsplash.com/photo-1537211790624-e6f568af4b13?auto=format&fit=crop&w=2000&q=80', // student driving with instructor — calm, daylight
  heroSecondary:
    'https://images.unsplash.com/photo-1615563164538-89e1da13fcc4?auto=format&fit=crop&w=1400&q=80', // dashboard / steering wheel
  about:
    'https://images.unsplash.com/photo-1630406144797-821be1f35d75?auto=format&fit=crop&w=1600&q=80', // instructor explaining lesson plan
  aboutPortrait:
    'https://images.unsplash.com/photo-1783861636404-0ca5b1861498?auto=format&fit=crop&w=900&q=80', // calm road / driving lesson
  bookingAccent:
    'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1400&q=80', // open road, scenic
  trust:
    'https://images.unsplash.com/photo-1790887672084-4cec5fa22bae?auto=format&fit=crop&w=1400&q=80', // learner L plate
  serviceFallback:
    'https://images.unsplash.com/photo-1611508106567-6218ae6c5f6a?auto=format&fit=crop&w=1200&q=80',
} as const;

// Niche-specific service imagery, keyed by lowercase keyword matches in the service name.
const SERVICE_IMAGE_LIBRARY: { keywords: string[]; url: string }[] = [
  {
    keywords: ['beginner', 'first', 'intro', 'learner'],
    url: 'https://images.unsplash.com/photo-1578041262130-633307b3bfd6?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['standard', 'lesson', 'regular'],
    url: 'https://images.unsplash.com/photo-1553782097-130fef5d3e27?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['highway', 'freeway', 'motorway'],
    url: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['parking', 'parallel', 'reverse'],
    url: 'https://images.unsplash.com/photo-1607857519715-9e94e187f5a8?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['road test', 'test prep', 'exam'],
    url: 'https://images.unsplash.com/photo-1630406144797-821be1f35d75?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['assessment', 'evaluation', 'consult'],
    url: 'https://images.unsplash.com/photo-1773063449875-332dff62b6e3?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['night', 'evening'],
    url: 'https://images.unsplash.com/photo-1524645343120-a4ae9f7d4343?auto=format&fit=crop&w=1200&q=80',
  },
  {
    keywords: ['refresher', 'advanced', 'defensive'],
    url: 'https://images.unsplash.com/photo-1516862523118-a3724eb136d7?auto=format&fit=crop&w=1200&q=80',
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
