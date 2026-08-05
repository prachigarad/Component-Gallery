'use client';

import { useEffect, useRef, useState } from 'react';
import { Category, Event } from '@/types/types';
import styles from './EventModal.module.css';

const CATS: Category[] = ['Work', 'Personal', 'Meeting', 'Deadline', 'Holiday'];

const catStyleMap: Record<Category, string> = {
  Work:     styles.catWork,
  Personal: styles.catPersonal,
  Meeting:  styles.catMeeting,
  Deadline: styles.catDeadline,
  Holiday:  styles.catHoliday,
};

export default function EventModal({ defaultDate = '', defaultTime = '', editEvent, onSave, onClose }: {
  defaultDate?: string;
  defaultTime?: string;
  editEvent?: Event | null;
  onSave: (data: Omit<Event, 'id'>) => void;
  onClose: () => void;
}) {
  const [title, setTitle]             = useState(editEvent?.title ?? '');
  const [date, setDate]               = useState(editEvent?.date ?? defaultDate);
  const [category, setCategory]       = useState<Category>(editEvent?.category ?? 'Work');
  const [startTime, setStartTime]     = useState(editEvent?.startTime ?? defaultTime);
  const [description, setDescription] = useState(editEvent?.description ?? '');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !date) return;
    onSave({ title: title.trim(), date, category, startTime: startTime || undefined, description: description || undefined });
    onClose();
  }

  return (
    <div className={styles.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2>{editEvent ? 'Edit event' : 'New event'}</h2>
          <button className={styles.closeBtn} onClick={onClose}>×</button>
        </div>

        <form className={styles.body} onSubmit={handleSubmit}>
          <input ref={titleRef} className={styles.input} value={title}
            onChange={(e) => setTitle(e.target.value)} placeholder="Event title" required />

          <div className={styles.row}>
            <input className={styles.input} type="date" value={date}
              onChange={(e) => setDate(e.target.value)} required />
            <input className={styles.input} type="time" value={startTime}
              onChange={(e) => setStartTime(e.target.value)} />
          </div>

          <div className={styles.cats}>
            {CATS.map((c) => (
              <button key={c} type="button" onClick={() => setCategory(c)}
                className={`${styles.catBtn} ${catStyleMap[c]} ${category === c ? styles.catActive : ''}`}>
                {c}
              </button>
            ))}
          </div>

          <textarea className={styles.input} value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Notes (optional)" rows={2} style={{ resize: 'none' }} />

          <div className={styles.footer}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.saveBtn}>{editEvent ? 'Update' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
