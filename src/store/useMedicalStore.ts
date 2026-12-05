import { create } from 'zustand';

import { sortAppointmentsChronologically } from '@/lib/schedule';
import {
  formatRut,
  validateBookingForm,
  type BookingFieldErrors,
  type BookingRequestInput,
} from '@/lib/validation';
import {
  clearStoredAppointments,
  getSeedDatabase,
  loadStoredAppointments,
  saveAppointments,
} from '@/services/medicalStorage';
import type { Appointment, Professional, Specialty } from '@/types/medical';

export type BookAppointmentResult =
  | {
      ok: true;
      appointment: Appointment;
    }
  | {
      ok: false;
      error: string;
      fieldErrors: BookingFieldErrors;
    };

export interface MedicalStoreState {
  specialties: Specialty[];
  professionals: Professional[];
  appointments: Appointment[];
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  bookAppointment: (
    input: BookingRequestInput,
    referenceDate?: Date,
  ) => Promise<BookAppointmentResult>;
  cancelAppointment: (appointmentId: string) => Promise<boolean>;
  clearError: () => void;
  resetDemoData: () => Promise<void>;
}

function createAppointmentId(): string {
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `apt-${Date.now()}-${randomSuffix}`;
}

const initialSeed = getSeedDatabase();

export const useMedicalStore = create<MedicalStoreState>((set, get) => ({
  specialties: initialSeed.specialties,
  professionals: initialSeed.professionals,
  appointments: sortAppointmentsChronologically(initialSeed.appointments),
  isHydrated: false,
  isLoading: false,
  error: null,

  hydrate: async () => {
    set({ isLoading: true, error: null });

    const seed = getSeedDatabase();
    const { appointments, error } = await loadStoredAppointments();

    set({
      specialties: seed.specialties,
      professionals: seed.professionals,
      appointments: sortAppointmentsChronologically(appointments),
      isHydrated: true,
      isLoading: false,
      error,
    });
  },

  bookAppointment: async (input, referenceDate = new Date()) => {
    const { professionals, appointments } = get();
    const validation = validateBookingForm(
      input,
      professionals,
      appointments,
      referenceDate,
    );

    if (!validation.isValid) {
      const errorMessage =
        validation.message ??
        'Revisa los datos ingresados antes de confirmar la reserva.';
      return {
        ok: false,
        error: errorMessage,
        fieldErrors: validation.fieldErrors,
      };
    }

    const professional = professionals.find(
      (item) => item.id === input.professionalId.trim(),
    );

    if (!professional) {
      return {
        ok: false,
        error: 'El profesional seleccionado no se encuentra disponible.',
        fieldErrors: {
          professionalId: 'Debes seleccionar un profesional válido.',
        },
      };
    }

    const newAppointment: Appointment = {
      id: createAppointmentId(),
      professionalId: professional.id,
      professionalName: professional.fullName,
      specialtyId: professional.specialtyId,
      specialtyName: professional.specialtyName,
      patientName: input.patientName.trim().replace(/\s+/g, ' '),
      patientRut: formatRut(input.patientRut),
      patientPhone: input.patientPhone?.trim() ?? '',
      patientEmail: input.patientEmail?.trim() ?? '',
      date: input.date.trim(),
      time: input.time.trim(),
      notes: input.notes.trim(),
      consultationFee: professional.consultationFee,
      status: 'confirmada',
      createdAt: new Date().toISOString(),
    };

    const nextAppointments = sortAppointmentsChronologically([
      ...appointments,
      newAppointment,
    ]);

    const persistResult = await saveAppointments(nextAppointments);
    if (!persistResult.ok) {
      const persistError =
        persistResult.error ??
        'No fue posible guardar la reserva en el dispositivo.';
      set({ error: persistError });
      return {
        ok: false,
        error: persistError,
        fieldErrors: {},
      };
    }

    set({
      appointments: nextAppointments,
      error: null,
    });

    return {
      ok: true,
      appointment: newAppointment,
    };
  },

  cancelAppointment: async (appointmentId) => {
    const { appointments } = get();
    const target = appointments.find((item) => item.id === appointmentId);

    if (!target || target.status !== 'confirmada') {
      return false;
    }

    const nextAppointments = appointments.map((item) =>
      item.id === appointmentId
        ? { ...item, status: 'cancelada' as const }
        : item,
    );

    const persistResult = await saveAppointments(nextAppointments);
    if (!persistResult.ok) {
      set({
        error:
          persistResult.error ??
          'No fue posible actualizar la cancelación en el dispositivo.',
      });
      return false;
    }

    set({
      appointments: nextAppointments,
      error: null,
    });

    return true;
  },

  clearError: () => {
    set({ error: null });
  },

  resetDemoData: async () => {
    set({ isLoading: true, error: null });

    const seed = getSeedDatabase();
    const clearResult = await clearStoredAppointments();

    set({
      specialties: seed.specialties,
      professionals: seed.professionals,
      appointments: sortAppointmentsChronologically(seed.appointments),
      isHydrated: true,
      isLoading: false,
      error: clearResult.error,
    });
  },
}));
