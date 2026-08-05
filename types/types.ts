export type Category = "Work" | "Personal" | "Meeting" | "Deadline" | "Holiday";
export type ViewMode = "month" | "week" | "day";

export interface Event {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  category: Category;
  description?: string;
  startTime?: string; // HH:mm
  endTime?: string;
}

export interface CalendarDay {
  date: Date;
  key: string;
  inMonth: boolean;
  isToday: boolean;
  events: Event[];
}
