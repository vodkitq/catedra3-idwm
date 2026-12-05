import AsyncStorage from '@react-native-async-storage/async-storage';

import type {
  Appointment,
  AppointmentStatus,
  MedicalDatabase,
} from '@/types/medical';

import rawDatabase from '../../data/db.json';

export const APPOINTMENTS_STORAGE_KEY =
  '@centromedico_snoopy:appointments_v1';

const VALID_STATUSES: readonly AppointmentStatus[] = [
  'confirmada',
  'cancelada',
  'completada',
];

const seedDatabase = rawDatabase as MedicalDatabase;

export interface StorageOperationResult {
  ok: boolean;
  error: string | null;
}

export interface LoadAppointmentsResult {
  appointments: Appointment[];
  error: string | null;
}

function isAppointmentStatus(value: unknown): value is AppointmentStatus {
  return (
    typeof value === 'string' &&
    VALID_STATUSES.includes(value as AppointmentStatus)
  );
}

function isValidAppointment(value: unknown): value is Appointment {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.id === 'string' &&
    candidate.id.length > 0 &&
    typeof candidate.professionalId === 'string' &&
    typeof candidate.professionalName === 'string' &&
    typeof candidate.specialtyId === 'string' &&
    typeof candidate.specialtyName === 'string' &&
    typeof candidate.patientName === 'string' &&
    typeof candidate.patientRut === 'string' &&
    typeof candidate.patientPhone === 'string' &&
    typeof candidate.patientEmail === 'string' &&
    typeof candidate.date === 'string' &&
    typeof candidate.time === 'string' &&
    typeof candidate.notes === 'string' &&
    typeof candidate.consultationFee === 'number' &&
    Number.isFinite(candidate.consultationFee) &&
    isAppointmentStatus(candidate.status) &&
    typeof candidate.createdAt === 'string'
  );
}

export function getSeedDatabase(): MedicalDatabase {
  return {
    specialties: seedDatabase.specialties.map((specialty) => ({
      ...specialty,
    })),
    professionals: seedDatabase.professionals.map((professional) => ({
      ...professional,
      availableDays: [...professional.availableDays],
      availableSlots: [...professional.availableSlots],
    })),
    appointments: seedDatabase.appointments.map((appointment) => ({
      ...appointment,
    })),
  };
}

export async function loadStoredAppointments(): Promise<LoadAppointmentsResult> {
  const fallbackAppointments = getSeedDatabase().appointments;

  try {
    const serialized = await AsyncStorage.getItem(APPOINTMENTS_STORAGE_KEY);
    if (serialized === null) {
      return {
        appointments: fallbackAppointments,
        error: null,
      };
    }

    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) {
      return {
        appointments: fallbackAppointments,
        error:
          'Los datos guardados no tienen un formato válido. Se restauraron los valores iniciales.',
      };
    }

    const validAppointments = parsed.filter(isValidAppointment);
    if (validAppointments.length !== parsed.length) {
      return {
        appointments: validAppointments,
        error:
          'Algunos registros almacenados estaban incompletos y fueron omitidos.',
      };
    }

    return {
      appointments: validAppointments,
      error: null,
    };
  } catch {
    return {
      appointments: fallbackAppointments,
      error:
        'No fue posible leer las reservas almacenadas. Se cargaron los datos iniciales.',
    };
  }
}

export async function saveAppointments(
  appointments: readonly Appointment[],
): Promise<StorageOperationResult> {
  try {
    const serialized = JSON.stringify(appointments);
    await AsyncStorage.setItem(APPOINTMENTS_STORAGE_KEY, serialized);
    return {
      ok: true,
      error: null,
    };
  } catch {
    return {
      ok: false,
      error: 'No fue posible guardar tus reservas en el dispositivo.',
    };
  }
}

export async function clearStoredAppointments(): Promise<StorageOperationResult> {
  try {
    await AsyncStorage.removeItem(APPOINTMENTS_STORAGE_KEY);
    return {
      ok: true,
      error: null,
    };
  } catch {
    return {
      ok: false,
      error: 'No fue posible restablecer el almacenamiento local.',
    };
  }
}
