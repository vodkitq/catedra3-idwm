import type {
  Appointment,
  BookingFormInput,
  Professional,
} from '@/types/medical';

import {
  isPastDate,
  isPastDateTime,
  isSlotAvailable,
  isValidIsoDate,
  isValidTime,
} from './schedule';

const RAW_RUT_PATTERN = /^(\d{1,2}(\.?\d{3}){2}|\d{7,8})-?[\dkK]$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const MIN_NOTES_LENGTH = 5;
const MAX_NOTES_LENGTH = 300;

export type BookingRequestInput = Omit<
  BookingFormInput,
  'patientPhone' | 'patientEmail'
> &
  Partial<Pick<BookingFormInput, 'patientPhone' | 'patientEmail'>>;

export type BookingValidationField =
  | 'professionalId'
  | 'date'
  | 'time'
  | 'patientName'
  | 'patientRut'
  | 'patientPhone'
  | 'patientEmail'
  | 'notes';

export type BookingFieldErrors = Partial<
  Record<BookingValidationField, string>
>;

export interface BookingValidationResult {
  isValid: boolean;
  fieldErrors: BookingFieldErrors;
  message: string | null;
}

export function cleanRut(rut: string): string {
  return rut.replace(/[^0-9kK]/g, '').toUpperCase();
}

export function calculateRutVerifier(bodyDigits: string): string {
  let sum = 0;
  let multiplier = 2;

  for (let index = bodyDigits.length - 1; index >= 0; index -= 1) {
    sum += Number(bodyDigits[index]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const remainder = 11 - (sum % 11);
  if (remainder === 11) {
    return '0';
  }

  if (remainder === 10) {
    return 'K';
  }

  return String(remainder);
}

export function formatRut(rut: string): string {
  const cleaned = cleanRut(rut);
  if (cleaned.length === 0) {
    return '';
  }

  if (cleaned.length === 1) {
    return cleaned;
  }

  const body = cleaned.slice(0, -1);
  const verifier = cleaned.slice(-1);
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return `${formattedBody}-${verifier}`;
}

export function validateRut(rut: string): boolean {
  const trimmed = rut.trim();
  if (!RAW_RUT_PATTERN.test(trimmed)) {
    return false;
  }

  const cleaned = cleanRut(trimmed);
  if (cleaned.length < 8 || cleaned.length > 9) {
    return false;
  }

  const body = cleaned.slice(0, -1);
  const verifier = cleaned.slice(-1);

  if (!/^\d+$/.test(body) || /^0+$/.test(body)) {
    return false;
  }

  return calculateRutVerifier(body) === verifier;
}

export function validateBookingForm(
  input: BookingRequestInput,
  professionals: readonly Professional[],
  appointments: readonly Appointment[],
  referenceDate: Date = new Date(),
): BookingValidationResult {
  const fieldErrors: BookingFieldErrors = {};

  const professionalId = input.professionalId.trim();
  const professional = professionals.find((item) => item.id === professionalId);

  if (!professionalId || !professional) {
    fieldErrors.professionalId = 'Debes seleccionar un profesional válido.';
  }

  const date = input.date.trim();
  if (!date) {
    fieldErrors.date = 'Debes seleccionar una fecha de atención.';
  } else if (!isValidIsoDate(date)) {
    fieldErrors.date = 'La fecha seleccionada no es válida.';
  } else if (isPastDate(date, referenceDate)) {
    fieldErrors.date = 'No es posible reservar en una fecha pasada.';
  } else if (professional && !professional.availableDays.includes(date)) {
    fieldErrors.date =
      'El profesional no tiene atención disponible en la fecha seleccionada.';
  }

  const time = input.time.trim();
  if (!time) {
    fieldErrors.time = 'Debes seleccionar un horario de atención.';
  } else if (!isValidTime(time)) {
    fieldErrors.time = 'El horario seleccionado no es válido.';
  } else if (professional && !professional.availableSlots.includes(time)) {
    fieldErrors.time =
      'El horario seleccionado no pertenece a la agenda del profesional.';
  } else if (!fieldErrors.date && isPastDateTime(date, time, referenceDate)) {
    fieldErrors.time = 'No es posible reservar en un horario que ya pasó.';
  } else if (
    professional &&
    !fieldErrors.date &&
    !isSlotAvailable(appointments, professional.id, date, time)
  ) {
    fieldErrors.time =
      'Este horario ya se encuentra ocupado para el profesional seleccionado.';
  }

  const normalizedName = input.patientName.trim().replace(/\s+/g, ' ');
  const nameWords = normalizedName
    .split(' ')
    .filter((word) => word.length >= 2);

  if (!normalizedName) {
    fieldErrors.patientName = 'Ingresa el nombre completo del paciente.';
  } else if (nameWords.length < 2) {
    fieldErrors.patientName = 'Ingresa al menos un nombre y un apellido.';
  }

  const patientRut = input.patientRut.trim();
  if (!patientRut) {
    fieldErrors.patientRut = 'Ingresa el RUT del paciente.';
  } else if (!validateRut(patientRut)) {
    fieldErrors.patientRut =
      'Ingresa un RUT chileno válido (ej. 12.345.678-5).';
  }

  const patientPhone = input.patientPhone?.trim() ?? '';
  if (patientPhone.length > 0) {
    const phoneDigits = patientPhone.replace(/\D/g, '');
    if (phoneDigits.length < 8) {
      fieldErrors.patientPhone = 'Ingresa un teléfono de contacto válido.';
    }
  }

  const patientEmail = input.patientEmail?.trim() ?? '';
  if (patientEmail.length > 0 && !EMAIL_PATTERN.test(patientEmail)) {
    fieldErrors.patientEmail = 'Ingresa un correo electrónico válido.';
  }

  const notes = input.notes.trim();
  if (!notes) {
    fieldErrors.notes = 'Ingresa el motivo de la consulta.';
  } else if (notes.length < MIN_NOTES_LENGTH) {
    fieldErrors.notes = `El motivo de consulta debe tener al menos ${MIN_NOTES_LENGTH} caracteres.`;
  } else if (notes.length > MAX_NOTES_LENGTH) {
    fieldErrors.notes = `El motivo de consulta no puede superar los ${MAX_NOTES_LENGTH} caracteres.`;
  }

  const errorMessages = Object.values(fieldErrors).filter(
    (value): value is string => typeof value === 'string' && value.length > 0,
  );

  if (errorMessages.length === 0) {
    return {
      isValid: true,
      fieldErrors: {},
      message: null,
    };
  }

  return {
    isValid: false,
    fieldErrors,
    message:
      errorMessages.length === 1
        ? errorMessages[0]
        : 'Revisa los campos marcados antes de confirmar tu reserva.',
  };
}
