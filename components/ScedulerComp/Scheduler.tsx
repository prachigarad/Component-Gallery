'use client';

import { useState } from 'react';
import { useScheduler } from '@/hooks/useScheduler';
import { monthLabel } from '@/lib/dateUtils';
import { Event } from '@/types/types';

import styles from './Scheduler.module.css';
import CalendarCell from './CalendarCell';
import DayView from './DayView';
import EventModal from './EventModal';
import WeekView from './WeekView';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toHHmm(hour: number) {
  return `${String(hour).padStart(2, '0')}:00`;
}

export default function Scheduler() {
  const {
    cursor,
    view,
    setView,
    grid,
    events,
    prev,
    next,
    goToday,
    addEvent,
    removeEvent,
    updateEvent,
  } = useScheduler();

  const [modalOpen, setModalOpen] = useState(false);
  const [activeDate, setActiveDate] = useState('');
  const [activeTime, setActiveTime] = useState('');
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  function openNew(date?: string, hour?: number) {
    setActiveDate(date ?? '');
    setActiveTime(hour !== undefined ? toHHmm(hour) : '');
    setEditingEvent(null);
    setModalOpen(true);
  }

  function handleSave(data: Omit<Event, 'id'>) {
    if (editingEvent) updateEvent(editingEvent.id, data);
    else addEvent(data);
  }

  // Header label changes based on view
  function headerLabel() {
    if (view === 'month') return monthLabel(cursor);
    if (view === 'week') {
      const d = new Date(cursor);
      d.setDate(d.getDate() - d.getDay());
      const end = new Date(d);
      end.setDate(d.getDate() + 6);
      const startStr = d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const endStr = end.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startStr} – ${endStr}`;
    }
    return cursor.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className={styles.wrapper}>
      {/* Toolbar */}
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <button
            onClick={prev}
            className={styles.iconBtn}
            aria-label="Previous"
          >
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button onClick={goToday} className={styles.todayBtn}>
            Today
          </button>
          <button onClick={next} className={styles.iconBtn} aria-label="Next">
            <svg
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>

          <h1 className={styles.monthLabel}>{headerLabel()}</h1>
        </div>

        <div className={styles.toolbarRight}>
          <div className={styles.viewTabs}>
            {(['month', 'week', 'day'] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`${styles.tab} ${view === v ? styles.tabActive : ''}`}
              >
                {v}
              </button>
            ))}
          </div>
          <button onClick={() => openNew()} className={styles.addBtn}>
            <span className={styles.addBtnPlus}>+</span> New event
          </button>
        </div>
      </div>

      {/* Month view */}
      {view === 'month' && (
        <>
          <div className={styles.dayHeaders}>
            {DAYS.map((d) => (
              <div key={d} className={styles.dayLabel}>
                {d}
              </div>
            ))}
          </div>
          <div className={styles.calGrid}>
            {grid.map((cell) => (
              <CalendarCell
                key={cell.key}
                cell={cell}
                onDayClick={(key) => openNew(key)}
                onDelete={removeEvent}
              />
            ))}
          </div>
        </>
      )}

      {/* Week view */}
      {view === 'week' && (
        <WeekView
          cursor={cursor}
          events={events}
          onCellClick={(date, hour) => openNew(date, hour)}
        />
      )}

      {/* Day view */}
      {view === 'day' && (
        <DayView
          cursor={cursor}
          events={events}
          onCellClick={(date, hour) => openNew(date, hour)}
        />
      )}

      {/* Modal */}
      {modalOpen && (
        <EventModal
          defaultDate={activeDate}
          defaultTime={activeTime}
          editEvent={editingEvent}
          onSave={handleSave}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  );
}
