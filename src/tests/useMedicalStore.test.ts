import AsyncStorage from '@react-native-async-storage/async-storage';

import { isSlotAvailable } from '@/lib/schedule';
import {
  APPOINTMENTS_STORAGE_KEY,
  getSeedDatabase,
} from '@/services/medicalStorage';
import { useMedicalStore } from '@/store/useMedicalStore';
import type { Appointment } from '@/types/medical';

const referenceDate = new Date(2026, 11, 5, 10, 0, 0, 0);

function resetStoreState(): void {
  const seed = getSeedDatabase();
  useMedicalStore.setState({
    specialties: seed.specialties,
    professionals: seed.professionals,
    appointments: seed.appointments,
    isHydrated: false,
    isLoading: false,
    error: null,
  });
}

describe('useMedicalStore y persistencia en AsyncStorage', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    resetStoreState();
  });

  test('hidrata el store desde la semilla de db.json cuando no existen reservas guardadas', async () => {
    await useMedicalStore.getState().hydrate();

    const state = useMedicalStore.getState();
    expect(state.isHydrated).toBe(true);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.specialties).toHaveLength(5);
    expect(state.professionals).toHaveLength(10);
    expect(state.appointments).toEqual([]);
  });

  test('maneja JSON corrupto en AsyncStorage sin romper la aplicación', async () => {
    await AsyncStorage.setItem(APPOINTMENTS_STORAGE_KEY, '{json-corrupto');

    await useMedicalStore.getState().hydrate();

    const state = useMedicalStore.getState();
    expect(state.isHydrated).toBe(true);
    expect(state.appointments).toEqual([]);
    expect(state.error).toBeTruthy();

    useMedicalStore.getState().clearError();
    expect(useMedicalStore.getState().error).toBeNull();
  });

  test('crea una reserva válida, actualiza el estado y persiste JSON en AsyncStorage', async () => {
    await useMedicalStore.getState().hydrate();

    const bookingResult = await useMedicalStore.getState().bookAppointment(
      {
        professionalId: 'prof-pediatria-1',
        patientName: 'Lucas Herrera Soto',
        patientRut: '12345670k',
        patientPhone: '+56 9 9123 4567',
        patientEmail: 'lucas@correo.cl',
        date: '2026-12-07',
        time: '10:30',
        notes: 'Control niño sano y revisión de calendario de vacunas.',
      },
      referenceDate,
    );

    expect(bookingResult.ok).toBe(true);
    if (!bookingResult.ok) {
      return;
    }

    expect(bookingResult.appointment.patientRut).toBe('12.345.670-K');
    expect(bookingResult.appointment.status).toBe('confirmada');
    expect(bookingResult.appointment.consultationFee).toBe(32000);

    const state = useMedicalStore.getState();
    expect(state.appointments).toHaveLength(1);

    const storedRaw = await AsyncStorage.getItem(APPOINTMENTS_STORAGE_KEY);
    expect(storedRaw).not.toBeNull();
    const parsedStored = JSON.parse(storedRaw ?? '[]') as Appointment[];
    expect(parsedStored).toHaveLength(1);
    expect(parsedStored[0]?.id).toBe(bookingResult.appointment.id);

    resetStoreState();
    await useMedicalStore.getState().hydrate();
    expect(useMedicalStore.getState().appointments).toHaveLength(1);
    expect(useMedicalStore.getState().appointments[0]?.id).toBe(
      bookingResult.appointment.id,
    );
  });

  test('bloquea el horario ocupado y rechaza la doble reserva', async () => {
    await useMedicalStore.getState().hydrate();

    const firstBooking = await useMedicalStore.getState().bookAppointment(
      {
        professionalId: 'prof-cardiologia-1',
        patientName: 'Marta Paredes Ríos',
        patientRut: '12.345.678-5',
        date: '2026-12-09',
        time: '15:00',
        notes: 'Evaluación preventiva de presión arterial.',
      },
      referenceDate,
    );

    expect(firstBooking.ok).toBe(true);
    expect(
      isSlotAvailable(
        useMedicalStore.getState().appointments,
        'prof-cardiologia-1',
        '2026-12-09',
        '15:00',
      ),
    ).toBe(false);

    const duplicateBooking = await useMedicalStore.getState().bookAppointment(
      {
        professionalId: 'prof-cardiologia-1',
        patientName: 'Carlos Fuentes Vera',
        patientRut: '11.111.111-1',
        date: '2026-12-09',
        time: '15:00',
        notes: 'Control cardiológico anual de seguimiento.',
      },
      referenceDate,
    );

    expect(duplicateBooking.ok).toBe(false);
    if (!duplicateBooking.ok) {
      expect(duplicateBooking.fieldErrors.time).toBeDefined();
    }
    expect(useMedicalStore.getState().appointments).toHaveLength(1);
  });

  test('cancela una reserva activa, persiste el cambio y libera el horario inmediatamente', async () => {
    await useMedicalStore.getState().hydrate();

    const booking = await useMedicalStore.getState().bookAppointment(
      {
        professionalId: 'prof-dermatologia-1',
        patientName: 'Sofía Castro León',
        patientRut: '12.345.675-0',
        date: '2026-12-10',
        time: '11:30',
        notes: 'Evaluación dermatológica de manchas en piel.',
      },
      referenceDate,
    );

    expect(booking.ok).toBe(true);
    if (!booking.ok) {
      return;
    }

    const cancelled = await useMedicalStore
      .getState()
      .cancelAppointment(booking.appointment.id);

    expect(cancelled).toBe(true);
    expect(useMedicalStore.getState().appointments[0]?.status).toBe(
      'cancelada',
    );
    expect(
      isSlotAvailable(
        useMedicalStore.getState().appointments,
        'prof-dermatologia-1',
        '2026-12-10',
        '11:30',
      ),
    ).toBe(true);

    const rebooking = await useMedicalStore.getState().bookAppointment(
      {
        professionalId: 'prof-dermatologia-1',
        patientName: 'Diego Molina Ruiz',
        patientRut: '12.345.678-5',
        date: '2026-12-10',
        time: '11:30',
        notes: 'Revisión de dermatitis atópica en brazos.',
      },
      referenceDate,
    );

    expect(rebooking.ok).toBe(true);
    expect(
      isSlotAvailable(
        useMedicalStore.getState().appointments,
        'prof-dermatologia-1',
        '2026-12-10',
        '11:30',
      ),
    ).toBe(false);

    await useMedicalStore.getState().resetDemoData();
    expect(useMedicalStore.getState().appointments).toEqual([]);
    const storedAfterReset = await AsyncStorage.getItem(
      APPOINTMENTS_STORAGE_KEY,
    );
    expect(storedAfterReset).toBeNull();
  });
});
