'use client';

import { CalendarDay, Event } from '@/types/types';

import styles from './CalendarCell.module.css';
import EventChip from './EventChip';

export default function CalendarCell({
  cell,
  onDayClick,
  onDelete,
}: {
  cell: CalendarDay;
  onDayClick: (key: string) => void;
  onDelete: (id: number) => void;
}) {
  const { key, date, inMonth, isToday, events } = cell;
  const visible = events.slice(0, 3);
  const overflow = events.length - visible.length;

  const cellClass = [styles.cell, !inMonth ? styles.cellOtherMonth : ''].join(
    ' '
  );

  const numClass = [
    styles.dayNum,
    isToday ? styles.dayNumToday : !inMonth ? styles.dayNumOther : '',
  ].join(' ');

  return (
    <div className={cellClass} onDoubleClick={() => onDayClick(key)}>
      <span className={numClass}>{date.getDate()}</span>
      <div>
        {visible.map((ev: Event) => (
          <EventChip key={ev.id} event={ev} onDelete={onDelete} />
        ))}
        {overflow > 0 && <p className={styles.overflow}>+{overflow} more</p>}
      </div>
    </div>
  );
}
