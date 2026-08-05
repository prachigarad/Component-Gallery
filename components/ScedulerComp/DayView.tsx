'use client';

import { Event } from '@/types/types';
import styles from './DayView.module.css';

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

const BG: Record<string, string> = {
  Work: '#dbeafe',
  Personal: '#d1fae5',
  Meeting: '#ede9fe',
  Deadline: '#fee2e2',
  Holiday: '#fef3c7',
};
const FG: Record<string, string> = {
  Work: '#1e40af',
  Personal: '#065f46',
  Meeting: '#4c1d95',
  Deadline: '#991b1b',
  Holiday: '#92400e',
};
const BORDER: Record<string, string> = {
  Work: '#2563eb',
  Personal: '#059669',
  Meeting: '#7c3aed',
  Deadline: '#dc2626',
  Holiday: '#d97706',
};

export default function DayView({
  cursor,
  events,
  onCellClick,
}: {
  cursor: Date;
  events: Event[];
  onCellClick: (date: string, hour: number) => void;
}) {
  const key = toKey(cursor);
  const todayKey = toKey(new Date());
  const isToday = key === todayKey;

  const dayEvents = events.filter((e) => e.date === key);
  const allDay = dayEvents.filter((e) => !e.startTime);
  const timed = dayEvents.filter((e) => e.startTime);

  return (
    <div className={styles.wrap}>
      {/* Day header */}
      <div className={styles.header}>
        <div className={styles.gutter} />
        <div className={styles.headCell}>
          <span className={styles.weekDay}>
            {cursor.toLocaleDateString('en-US', { weekday: 'long' })}
          </span>
          <span className={`${styles.dayNum} ${isToday ? styles.today : ''}`}>
            {cursor.getDate()}
          </span>
        </div>
      </div>

      {/* All-day events */}
      {allDay.length > 0 && (
        <div className={styles.allDayRow}>
          <div className={styles.allDayLabel}>All day</div>
          <div className={styles.allDayChips}>
            {allDay.map((ev) => (
              <div
                key={ev.id}
                className={styles.allDayChip}
                style={{
                  background: BG[ev.category] ?? '#f3f4f6',
                  color: FG[ev.category] ?? '#374151',
                }}
              >
                {ev.title}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hourly grid */}
      <div className={styles.scrollArea}>
        {HOURS.map((hour) => {
          const slotEvs = timed.filter(
            (e) => parseInt(e.startTime!.split(':')[0]) === hour
          );
          const label =
            hour === 0
              ? '12am'
              : `${hour % 12 || 12}${hour < 12 ? 'am' : 'pm'}`;
          return (
            <div
              key={hour}
              className={styles.row}
              onClick={() => onCellClick(key, hour)}
            >
              <div className={styles.hourLabel}>{label}</div>
              <div className={styles.slot}>
                {slotEvs.map((ev) => (
                  <div
                    key={ev.id}
                    className={styles.event}
                    style={{
                      background: BG[ev.category] ?? '#f3f4f6',
                      color: FG[ev.category] ?? '#374151',
                      borderLeft: `3px solid ${BORDER[ev.category] ?? '#9ca3af'}`,
                    }}
                  >
                    <span className={styles.evTime}>{ev.startTime}</span>
                    <span className={styles.evTitle}>{ev.title}</span>
                    {ev.description && (
                      <span className={styles.evDesc}>{ev.description}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
