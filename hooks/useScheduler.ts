'use client';
import { useState, useMemo, useCallback, useEffect } from 'react';
import { Event, CalendarDay, ViewMode } from '@/types/types';
import { eventService } from '@/services/eventService';
import {
  toKey,
  todayKey,
  addMonths,
  getDaysInMonth,
  firstDayOfMonth,
} from '@/lib/dateUtils';

export function useScheduler() {
  const [cursor, setCursor] = useState(new Date(2026, 4, 1));
  const [view, setView] = useState<ViewMode>('month');
  const [events, setEvents] = useState<Event[]>([]);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    setEvents(eventService.all());
  }, []);

  const TODAY = todayKey();

  const grid = useMemo((): CalendarDay[] => {
    const y = cursor.getFullYear();
    const m = cursor.getMonth();
    const totalDays = getDaysInMonth(cursor);
    const startOffset = firstDayOfMonth(cursor);
    const prevTotal = new Date(y, m, 0).getDate();
    const cells: CalendarDay[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(y, m - 1, prevTotal - i);
      const key = toKey(d);
      cells.push({
        date: d,
        key,
        inMonth: false,
        isToday: key === TODAY,
        events: eventService.forDate(events, key),
      });
    }

    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(y, m, d);
      const key = toKey(date);
      cells.push({
        date,
        key,
        inMonth: true,
        isToday: key === TODAY,
        events: eventService.forDate(events, key),
      });
    }

    const left = 42 - cells.length;
    for (let d = 1; d <= left; d++) {
      const date = new Date(y, m + 1, d);
      const key = toKey(date);
      cells.push({
        date,
        key,
        inMonth: false,
        isToday: key === TODAY,
        events: eventService.forDate(events, key),
      });
    }
    return cells;
  }, [cursor, events, TODAY]);

  const prev = useCallback(() => setCursor((c) => addMonths(c, -1)), []);

  const next = useCallback(() => setCursor((c) => addMonths(c, 1)), []);

  const goToday = useCallback(() => setCursor(new Date()), []);

  const addEvent = useCallback((data: Omit<Event, 'id'>) => {
    setEvents((prev) => eventService.add(prev, data));
  }, []);

  const removeEvent = useCallback((id: number) => {
    setEvents((prev) => eventService.remove(prev, id));
  }, []);

  const updateEvent = useCallback((id: number, patch: Partial<Event>) => {
    setEvents((prev) => eventService.update(prev, id, patch));
  }, []);

  return {
    cursor,
    view,
    setView,
    grid,
    events,
    selected,
    setSelected,
    prev,
    next,
    goToday,
    addEvent,
    removeEvent,
    updateEvent,
  };
}
