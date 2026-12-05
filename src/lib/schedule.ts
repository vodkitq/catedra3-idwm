import type { Appointment, Professional } from '@/types/medical';

import { normalizeText } from './format';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_24H_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const SPANISH_WEEKDAYS: readonly string[] = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const SPANISH_MONTHS: readonly string[] = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

function padTwoDigits(value: number): string {
  return value.toString().padStart(2, '0');
}

export function toIsoDateString(date: Date): string {
  const year = date.getFullYear();
  const month = padTwoDigits(date.getMonth() + 1);
  const day = padTwoDigits(date.getDate());
  return `${year}-${month}-${day}`;
}

export function isValidIsoDate(dateStr: string): boolean {
  const match = ISO_DATE_PATTERN.exec(dateStr);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isValidTime(timeStr: string): boolean {
  return TIME_24H_PATTERN.test(timeStr);
}

export function parseLocalDate(dateStr: string): Date | null {
  if (!isValidIsoDate(dateStr)) {
    return null;
  }

  const match = ISO_DATE_PATTERN.exec(dateStr);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

export function parseAppointmentDateTime(
  dateStr: string,
  timeStr: string,
): Date | null {
  const baseDate = parseLocalDate(dateStr);
  const timeMatch = TIME_24H_PATTERN.exec(timeStr);
  if (!baseDate || !timeMatch) {
    return null;
  }

  const hours = Number(timeMatch[1]);
  const minutes = Number(timeMatch[2]);
  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    hours,
    minutes,
    0,
    0,
  );
}

export function isPastDate(
  dateStr: string,
  referenceDate: Date = new Date(),
): boolean {
  if (!isValidIsoDate(dateStr)) {
    return true;
  }

  const todayIso = toIsoDateString(referenceDate);
  return dateStr < todayIso;
}

export function isPastDateTime(
  dateStr: string,
  timeStr: string,
  referenceDate: Date = new Date(),
): boolean {
  const dateTime = parseAppointmentDateTime(dateStr, timeStr);
  if (!dateTime) {
    return true;
  }

  return dateTime.getTime() < referenceDate.getTime();
}

export function getUpcomingAvailableDates(
  availableDays: readonly string[],
  referenceDate: Date = new Date(),
): string[] {
  const todayIso = toIsoDateString(referenceDate);
  const uniqueValidDates = new Set<string>();

  for (const day of availableDays) {
    if (isValidIsoDate(day) && day >= todayIso) {
      uniqueValidDates.add(day);
    }
  }

  return Array.from(uniqueValidDates).sort((a, b) => a.localeCompare(b));
}

export function getProfessionalAvailableDates(
  professional: Professional,
  referenceDate: Date = new Date(),
): string[] {
  return getUpcomingAvailableDates(professional.availableDays, referenceDate);
}

export function formatDateSpanish(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) {
    return dateStr;
  }

  const weekday = SPANISH_WEEKDAYS[parsed.getDay()];
  const dayOfMonth = parsed.getDate();
  const month = SPANISH_MONTHS[parsed.getMonth()];

  return `${weekday} ${dayOfMonth} de ${month}`;
}

export function isSlotAvailable(
  appointments: readonly Appointment[],
  professionalId: string,
  date: string,
  time: string,
): boolean {
  return !appointments.some(
    (appointment) =>
      appointment.status === 'confirmada' &&
      appointment.professionalId === professionalId &&
      appointment.date === date &&
      appointment.time === time,
  );
}

export function getAvailableSlotsForDate(
  professional: Professional,
  appointments: readonly Appointment[],
  date: string,
): string[] {
  if (!professional.availableDays.includes(date)) {
    return [];
  }

  return professional.availableSlots.filter((slot) =>
    isSlotAvailable(appointments, professional.id, date, slot),
  );
}

export function sortAppointmentsChronologically(
  appointments: readonly Appointment[],
): Appointment[] {
  return [...appointments].sort((first, second) => {
    const dateComparison = first.date.localeCompare(second.date);
    if (dateComparison !== 0) {
      return dateComparison;
    }

    const timeComparison = first.time.localeCompare(second.time);
    if (timeComparison !== 0) {
      return timeComparison;
    }

    return first.createdAt.localeCompare(second.createdAt);
  });
}

export function getNextUpcomingAppointment(
  appointments: readonly Appointment[],
  referenceDate: Date = new Date(),
): Appointment | null {
  const referenceTime = referenceDate.getTime();
  const upcomingActive = appointments.filter((appointment) => {
    if (appointment.status !== 'confirmada') {
      return false;
    }

    const appointmentDateTime = parseAppointmentDateTime(
      appointment.date,
      appointment.time,
    );
    return (
      appointmentDateTime !== null &&
      appointmentDateTime.getTime() >= referenceTime
    );
  });

  if (upcomingActive.length === 0) {
    return null;
  }

  const sorted = sortAppointmentsChronologically(upcomingActive);
  return sorted[0] ?? null;
}

export function filterProfessionals(
  professionals: readonly Professional[],
  specialtyId: string | null | undefined,
  searchQuery: string,
): Professional[] {
  const normalizedSpecialtyId = specialtyId?.trim() ?? '';
  const hasSpecialtyFilter =
    normalizedSpecialtyId.length > 0 &&
    normalizedSpecialtyId !== 'all' &&
    normalizedSpecialtyId !== 'todas';
  const normalizedQuery = normalizeText(searchQuery);

  return professionals.filter((professional) => {
    if (hasSpecialtyFilter && professional.specialtyId !== normalizedSpecialtyId) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      return normalizeText(professional.fullName).includes(normalizedQuery);
    }

    return true;
  });
}
