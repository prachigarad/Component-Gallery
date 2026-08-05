'use client';
import { Event } from '@/types/types';
import styles from './EventChip.module.css';

export default function EventChip({
  event,
  onDelete,
}: {
  event: Event;
  onDelete: (id: number) => void;
}) {
  const chipClass = `${styles.chip} ${styles[event.category] ?? ''}`;

  return (
    <div className={chipClass}>
      <span className={styles.label}>{event.title}</span>
      <button
        className={styles.deleteBtn}
        onClick={(e) => {
          e.stopPropagation();
          onDelete(event.id);
        }}
        aria-label={`Remove ${event.title}`}
      >
        ×
      </button>
    </div>
  );
}
