'use client';

import { Event } from '@/types/types';
import styles from './WeekView.module.css';

function getWeekDays(date: Date): Date[] {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return x;
  });
}

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const BG: Record<string, string> = {
  Work: '#dbeafe', Personal: '#d1fae5', Meeting: '#ede9fe', Deadline: '#fee2e2', Holiday: '#fef3c7',
};
const FG: Record<string, string> = {
  Work: '#1e40af', Personal: '#065f46', Meeting: '#4c1d95', Deadline: '#991b1b', Holiday: '#92400e',
};

export default function WeekView({ cursor, events, onCellClick }: {
  cursor: Date;
  events: Event[];
  onCellClick: (date: string, hour: number) => void;
}) {
  const days = getWeekDays(cursor);
  const todayKey = toKey(new Date());

  return (
    <div className={styles.wrap}>
      <div className={styles.header}>
        <div className={styles.gutter} />
        {days.map((d, i) => {
          const isToday = toKey(d) === todayKey;
          return (
            <div key={i} className={styles.headCell}>
              <span className={styles.dayName}>{DAY_NAMES[d.getDay()]}</span>
              <span className={`${styles.dayNum} ${isToday ? styles.today : ''}`}>{d.getDate()}</span>
            </div>
          );
        })}
      </div>

      <div className={styles.scrollArea}>
        {HOURS.map((hour) => (
          <div key={hour} className={styles.row}>
            <div className={styles.hourLabel}>
              {hour === 0 ? '' : `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`}
            </div>
            {days.map((d, di) => {
              const key = toKey(d);
              const evs = events.filter(e =>
                e.date === key && e.startTime && parseInt(e.startTime) === hour
              );
              return (
                <div key={di} className={styles.cell} onClick={() => onCellClick(key, hour)}>
                  {evs.map(ev => (
                    <div key={ev.id} className={styles.chip}
                      style={{ background: BG[ev.category] ?? '#f3f4f6', color: FG[ev.category] ?? '#374151' }}>
                      {ev.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
