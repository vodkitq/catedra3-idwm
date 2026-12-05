import { formatCurrencyCLP, normalizeText } from '@/lib/format';
import {
  filterProfessionals,
  formatDateSpanish,
  getNextUpcomingAppointment,
  getUpcomingAvailableDates,
  isSlotAvailable,
  sortAppointmentsChronologically,
} from '@/lib/schedule';
import { getSeedDatabase } from '@/services/medicalStorage';
import type { Appointment } from '@/types/medical';

const seed = getSeedDatabase();

function createAppointment(overrides: Partial<Appointment>): Appointment {
  return {
    id: 'apt-base',
    professionalId: 'prof-medicina-1',
    professionalName: 'Dra. Camila Rojas Navarro',
    specialtyId: 'esp-medicina-general',
    specialtyName: 'Medicina General',
    patientName: 'Elena Morales',
    patientRut: '12.345.678-5',
    patientPhone: '',
    patientEmail: '',
    date: '2026-12-09',
    time: '10:30',
    notes: 'Control preventivo.',
    consultationFee: 28000,
    status: 'confirmada',
    createdAt: '2026-12-05T10:00:00.000Z',
    ...overrides,
  };
}

describe('Utilidades de formato', () => {
  test('formatea montos en pesos chilenos', () => {
    expect(formatCurrencyCLP(32000)).toBe('$32.000');
    expect(formatCurrencyCLP(0)).toBe('$0');
    expect(formatCurrencyCLP(1250000)).toBe('$1.250.000');
  });

  test('normaliza texto eliminando tildes, espacios extra y mayúsculas', () => {
    expect(normalizeText('  Dr. Sebastián Muñoz  ')).toBe(
      'dr. sebastian munoz',
    );
    expect(normalizeText('Pediatría')).toBe('pediatria');
  });
});

describe('Utilidades de agenda y disponibilidad', () => {
  test('obtiene únicamente fechas válidas presentes o futuras ordenadas', () => {
    const reference = new Date(2026, 11, 10, 9, 0, 0, 0);
    const dates = getUpcomingAvailableDates(
      ['2026-12-14', '2026-12-07', '2026-12-10', '2026-12-11', '2026-12-10'],
      reference,
    );

    expect(dates).toEqual(['2026-12-10', '2026-12-11', '2026-12-14']);
  });

  test('formatea fechas ISO en español claro', () => {
    expect(formatDateSpanish('2026-12-07')).toBe('Lunes 7 de diciembre');
    expect(formatDateSpanish('2026-12-08')).toBe('Martes 8 de diciembre');
  });

  test('isSlotAvailable detecta reservas activas e ignora canceladas', () => {
    const appointments: Appointment[] = [
      createAppointment({
        id: 'apt-1',
        professionalId: 'prof-medicina-1',
        date: '2026-12-07',
        time: '09:00',
        status: 'confirmada',
      }),
      createAppointment({
        id: 'apt-2',
        professionalId: 'prof-medicina-1',
        date: '2026-12-07',
        time: '09:30',
        status: 'cancelada',
      }),
    ];

    expect(
      isSlotAvailable(appointments, 'prof-medicina-1', '2026-12-07', '09:00'),
    ).toBe(false);
    expect(
      isSlotAvailable(appointments, 'prof-medicina-1', '2026-12-07', '09:30'),
    ).toBe(true);
    expect(
      isSlotAvailable(appointments, 'prof-medicina-2', '2026-12-07', '09:00'),
    ).toBe(true);
  });

  test('sortAppointmentsChronologically ordena ascendentemente sin mutar el arreglo original', () => {
    const original: Appointment[] = [
      createAppointment({ id: 'apt-3', date: '2026-12-11', time: '15:00' }),
      createAppointment({ id: 'apt-1', date: '2026-12-07', time: '09:30' }),
      createAppointment({ id: 'apt-2', date: '2026-12-07', time: '09:00' }),
    ];

    const sorted = sortAppointmentsChronologically(original);

    expect(sorted.map((item) => item.id)).toEqual(['apt-2', 'apt-1', 'apt-3']);
    expect(original.map((item) => item.id)).toEqual([
      'apt-3',
      'apt-1',
      'apt-2',
    ]);
  });

  test('getNextUpcomingAppointment retorna la reserva confirmada más próxima', () => {
    const reference = new Date(2026, 11, 7, 10, 0, 0, 0);
    const appointments: Appointment[] = [
      createAppointment({
        id: 'apt-past',
        date: '2026-12-07',
        time: '09:00',
        status: 'confirmada',
      }),
      createAppointment({
        id: 'apt-cancelled',
        date: '2026-12-07',
        time: '10:30',
        status: 'cancelada',
      }),
      createAppointment({
        id: 'apt-later',
        date: '2026-12-09',
        time: '15:00',
        status: 'confirmada',
      }),
      createAppointment({
        id: 'apt-next',
        date: '2026-12-07',
        time: '11:30',
        status: 'confirmada',
      }),
    ];

    const next = getNextUpcomingAppointment(appointments, reference);
    expect(next?.id).toBe('apt-next');

    const none = getNextUpcomingAppointment(
      appointments,
      new Date(2026, 11, 20, 10, 0, 0, 0),
    );
    expect(none).toBeNull();
  });

  test('filterProfessionals filtra por especialidad, nombre con o sin tildes y combinación', () => {
    const bySpecialty = filterProfessionals(
      seed.professionals,
      'esp-pediatria',
      '',
    );
    expect(bySpecialty).toHaveLength(2);
    expect(
      bySpecialty.every((item) => item.specialtyId === 'esp-pediatria'),
    ).toBe(true);

    const byNameWithoutAccent = filterProfessionals(
      seed.professionals,
      null,
      'sebastian',
    );
    expect(byNameWithoutAccent.map((item) => item.id)).toEqual([
      'prof-medicina-2',
    ]);

    const byNameWithAccent = filterProfessionals(
      seed.professionals,
      null,
      'DÍAZ',
    );
    expect(byNameWithAccent.map((item) => item.id)).toEqual([
      'prof-traumatologia-1',
    ]);

    const combinedMatch = filterProfessionals(
      seed.professionals,
      'esp-cardiologia',
      'cristian',
    );
    expect(combinedMatch.map((item) => item.id)).toEqual([
      'prof-cardiologia-1',
    ]);

    const combinedMismatch = filterProfessionals(
      seed.professionals,
      'esp-dermatologia',
      'cristian',
    );
    expect(combinedMismatch).toEqual([]);
  });
});
