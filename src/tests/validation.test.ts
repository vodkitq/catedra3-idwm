import {
  cleanRut,
  formatRut,
  validateBookingForm,
  validateRut,
  type BookingRequestInput,
} from '@/lib/validation';
import { getSeedDatabase } from '@/services/medicalStorage';
import type { Appointment } from '@/types/medical';

const seed = getSeedDatabase();
const referenceDate = new Date(2026, 11, 5, 10, 0, 0, 0);

function createValidBookingInput(
  overrides: Partial<BookingRequestInput> = {},
): BookingRequestInput {
  return {
    professionalId: 'prof-medicina-1',
    patientName: 'Camila Soto Pérez',
    patientRut: '12.345.678-5',
    patientPhone: '+56 9 8765 4321',
    patientEmail: 'camila.soto@correo.cl',
    date: '2026-12-07',
    time: '09:00',
    notes: 'Control médico preventivo anual y revisión de exámenes.',
    ...overrides,
  };
}

function createAppointment(overrides: Partial<Appointment> = {}): Appointment {
  return {
    id: 'apt-existing-1',
    professionalId: 'prof-medicina-1',
    professionalName: 'Dra. Camila Rojas Navarro',
    specialtyId: 'esp-medicina-general',
    specialtyName: 'Medicina General',
    patientName: 'Juan Pérez',
    patientRut: '11.111.111-1',
    patientPhone: '',
    patientEmail: '',
    date: '2026-12-07',
    time: '09:00',
    notes: 'Consulta general de control.',
    consultationFee: 28000,
    status: 'confirmada',
    createdAt: '2026-12-05T12:00:00.000Z',
    ...overrides,
  };
}

describe('Validación de RUT chileno', () => {
  test('limpia y formatea RUTs correctamente', () => {
    expect(cleanRut('12.345.678-5')).toBe('123456785');
    expect(cleanRut(' 12.345.670-k ')).toBe('12345670K');
    expect(formatRut('123456785')).toBe('12.345.678-5');
    expect(formatRut('12345670k')).toBe('12.345.670-K');
    expect(formatRut('')).toBe('');
  });

  test('acepta RUTs válidos con dígito verificador numérico y cero', () => {
    expect(validateRut('12.345.678-5')).toBe(true);
    expect(validateRut('12345678-5')).toBe(true);
    expect(validateRut('123456785')).toBe(true);
    expect(validateRut('11.111.111-1')).toBe(true);
    expect(validateRut('12.345.675-0')).toBe(true);
  });

  test('acepta RUTs válidos con dígito verificador K mayúscula o minúscula', () => {
    expect(validateRut('12.345.670-K')).toBe(true);
    expect(validateRut('12.345.670-k')).toBe(true);
    expect(validateRut('12345670k')).toBe(true);
  });

  test('rechaza RUTs inválidos, vacíos o con formato incorrecto', () => {
    expect(validateRut('')).toBe(false);
    expect(validateRut('   ')).toBe(false);
    expect(validateRut('12.345.678-9')).toBe(false);
    expect(validateRut('12.345.670-5')).toBe(false);
    expect(validateRut('00.000.000-0')).toBe(false);
    expect(validateRut('abc.def.ghi-k')).toBe(false);
    expect(validateRut('12..345.678-5')).toBe(false);
    expect(validateRut('1234-5')).toBe(false);
  });
});

describe('validateBookingForm', () => {
  test('valida correctamente un formulario completo y disponible', () => {
    const result = validateBookingForm(
      createValidBookingInput(),
      seed.professionals,
      [],
      referenceDate,
    );

    expect(result.isValid).toBe(true);
    expect(result.fieldErrors).toEqual({});
    expect(result.message).toBeNull();
  });

  test('reporta errores cuando los campos obligatorios están vacíos', () => {
    const result = validateBookingForm(
      {
        professionalId: '',
        patientName: '',
        patientRut: '',
        patientPhone: '',
        patientEmail: '',
        date: '',
        time: '',
        notes: '',
      },
      seed.professionals,
      [],
      referenceDate,
    );

    expect(result.isValid).toBe(false);
    expect(result.fieldErrors.professionalId).toBeDefined();
    expect(result.fieldErrors.date).toBeDefined();
    expect(result.fieldErrors.time).toBeDefined();
    expect(result.fieldErrors.patientName).toBeDefined();
    expect(result.fieldErrors.patientRut).toBeDefined();
    expect(result.fieldErrors.notes).toBeDefined();
    expect(result.message).toBeTruthy();
  });

  test('rechaza nombre incompleto sin apellido', () => {
    const result = validateBookingForm(
      createValidBookingInput({ patientName: 'Camila' }),
      seed.professionals,
      [],
      referenceDate,
    );

    expect(result.isValid).toBe(false);
    expect(result.fieldErrors.patientName).toBeDefined();
  });

  test('rechaza motivo de consulta demasiado corto o demasiado largo', () => {
    const shortResult = validateBookingForm(
      createValidBookingInput({ notes: 'Hola' }),
      seed.professionals,
      [],
      referenceDate,
    );

    expect(shortResult.isValid).toBe(false);
    expect(shortResult.fieldErrors.notes).toBeDefined();

    const longResult = validateBookingForm(
      createValidBookingInput({ notes: 'a'.repeat(301) }),
      seed.professionals,
      [],
      referenceDate,
    );

    expect(longResult.isValid).toBe(false);
    expect(longResult.fieldErrors.notes).toBeDefined();
  });

  test('rechaza una fecha pasada respecto a la fecha de referencia', () => {
    const result = validateBookingForm(
      createValidBookingInput({ date: '2026-12-04' }),
      seed.professionals,
      [],
      referenceDate,
    );

    expect(result.isValid).toBe(false);
    expect(result.fieldErrors.date).toBeDefined();
  });

  test('rechaza un horario que ya se encuentra ocupado por una cita confirmada', () => {
    const existingAppointments = [createAppointment()];
    const result = validateBookingForm(
      createValidBookingInput({
        professionalId: 'prof-medicina-1',
        date: '2026-12-07',
        time: '09:00',
      }),
      seed.professionals,
      existingAppointments,
      referenceDate,
    );

    expect(result.isValid).toBe(false);
    expect(result.fieldErrors.time).toBeDefined();
  });

  test('permite reservar un horario cuya reserva previa fue cancelada', () => {
    const cancelledAppointments = [
      createAppointment({ status: 'cancelada' }),
    ];
    const result = validateBookingForm(
      createValidBookingInput({
        professionalId: 'prof-medicina-1',
        date: '2026-12-07',
        time: '09:00',
      }),
      seed.professionals,
      cancelledAppointments,
      referenceDate,
    );

    expect(result.isValid).toBe(true);
    expect(result.fieldErrors).toEqual({});
  });
});
