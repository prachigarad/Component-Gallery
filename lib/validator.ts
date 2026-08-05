import { Event } from '@/types/types';

export type ValidationError = Partial<Record<keyof Event, string>>;

export function validateEvent(data: Partial<Event>): ValidationError {
  const errors: ValidationError = {};

  if (!data.title?.trim()) {
    errors.title = 'Title is required';
  } else if (data.title.trim().length > 80) {
    errors.title = 'Title must be under 80 characters';
  }

  if (!data.date) {
    errors.date = 'Date is required';
  }

  if (data.startTime && data.endTime) {
    if (data.startTime >= data.endTime) {
      errors.endTime = 'End time must be after start time';
    }
  }

  return errors;
}

export function isValid(errors: ValidationError) {
  return Object.keys(errors).length === 0;
}
