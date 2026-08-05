import { Event } from '@/types/types';
const KEY = 'sched:events';
const seed: Event[] = [
  {
    id: 1,
    title: 'Team standup',
    date: '2026-05-07',
    category: 'Meeting',
    startTime: '09:00',
  },
  {
    id: 2,
    title: 'Code review',
    date: '2026-05-07',
    category: 'Work',
    startTime: '11:00',
  },
  { id: 3, title: 'Sprint planning', date: '2026-05-09', category: 'Meeting' },
  { id: 4, title: 'Gym', date: '2026-05-12', category: 'Personal' },
  { id: 5, title: 'Feature freeze', date: '2026-05-14', category: 'Deadline' },
  { id: 6, title: '1:1 with manager', date: '2026-05-15', category: 'Meeting' },
  { id: 7, title: "Mother's Day", date: '2026-05-18', category: 'Holiday' },
  { id: 8, title: 'API integration', date: '2026-05-20', category: 'Work' },
  { id: 9, title: 'Design handoff', date: '2026-05-22', category: 'Deadline' },
  { id: 10, title: 'Weekend hike', date: '2026-05-25', category: 'Personal' },
  { id: 11, title: 'Memorial Day', date: '2026-05-26', category: 'Holiday' },
  { id: 12, title: 'Q2 review prep', date: '2026-05-28', category: 'Work' },
];

function load(): Event[] {
  if (typeof window === 'undefined') return seed;
  const raw = localStorage.getItem(KEY);
  return raw ? (JSON.parse(raw) as Event[]) : seed;
}

function persist(events: Event[]) {
  localStorage.setItem(KEY, JSON.stringify(events));
}

export const eventService = {
  all: load,

  add(events: Event[], data: Omit<Event, 'id'>): Event[] {
    const next = [...events, { ...data, id: Date.now() }];
    persist(next);
    return next;
  },

  remove(events: Event[], id: number): Event[] {
    const next = events.filter((e) => e.id !== id);
    persist(next);
    return next;
  },

  update(events: Event[], id: number, patch: Partial<Event>): Event[] {
    const next = events.map((e) => (e.id === id ? { ...e, ...patch } : e));
    persist(next);
    return next;
  },

  forDate(events: Event[], key: string) {
    return events.filter((e) => e.date === key);
  },
};
