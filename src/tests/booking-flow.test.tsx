import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import EspecialidadesScreen from '../../app/(tabs)/especialidades';
import MisHorasScreen from '../../app/(tabs)/mis-horas';
import ProfesionalDetailScreen from '../../app/profesional/[id]';

import { isSlotAvailable } from '@/lib/schedule';
import { getSeedDatabase } from '@/services/medicalStorage';
import { useMedicalStore } from '@/store/useMedicalStore';

const mockedUseRouter = jest.mocked(useRouter);
const mockedUseLocalSearchParams = jest.mocked(useLocalSearchParams);

const REFERENCE_DATE = new Date(2026, 11, 5, 10, 0, 0, 0);

async function resetHydratedStore(): Promise<void> {
  await AsyncStorage.clear();
  const seed = getSeedDatabase();
  useMedicalStore.setState({
    specialties: seed.specialties,
    professionals: seed.professionals,
    appointments: seed.appointments,
    isHydrated: false,
    isLoading: false,
    error: null,
  });
  await useMedicalStore.getState().hydrate();
}

describe('Flujos de usuario del Centro Médico Snoopy', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    jest.useFakeTimers({
      doNotFake: [
        'hrtime',
        'nextTick',
        'performance',
        'queueMicrotask',
        'requestAnimationFrame',
        'cancelAnimationFrame',
        'requestIdleCallback',
        'cancelIdleCallback',
        'setImmediate',
        'clearImmediate',
        'setInterval',
        'clearInterval',
        'setTimeout',
        'clearTimeout',
      ],
    });
    jest.setSystemTime(REFERENCE_DATE);

    mockedUseRouter.mockReturnValue({
      push: jest.fn(),
      replace: jest.fn(),
      back: jest.fn(),
    } as unknown as ReturnType<typeof useRouter>);
    mockedUseLocalSearchParams.mockReturnValue({});

    await resetHydratedStore();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Especialidades y Profesionales', () => {
    test('renderiza los 10 profesionales iniciales desde el store hidratado', async () => {
      const { getByText } = await render(<EspecialidadesScreen />);

      expect(getByText('Especialidades y Profesionales')).toBeOnTheScreen();
      expect(getByText('Mostrando 10 de 10 profesionales')).toBeOnTheScreen();
      expect(getByText('Dra. Camila Rojas Navarro')).toBeOnTheScreen();
      expect(getByText('Dr. Sebastián Morales Vega')).toBeOnTheScreen();
      expect(getByText('Dra. Francisca Araya Pinto')).toBeOnTheScreen();
      expect(useMedicalStore.getState().professionals).toHaveLength(10);
    });

    test('filtra por especialidad al presionar un chip dejando los 2 profesionales del área', async () => {
      const { getAllByText, getByRole, getByText, queryByText } = await render(
        <EspecialidadesScreen />,
      );

      await fireEvent.press(
        getByRole('button', { name: 'Especialidad Pediatría' }),
      );

      expect(getByText('Mostrando 2 de 10 profesionales')).toBeOnTheScreen();
      expect(getAllByText('Reservar hora')).toHaveLength(2);
      expect(getByText('Dra. Francisca Araya Pinto')).toBeOnTheScreen();
      expect(getByText('Dr. Matías Contreras Silva')).toBeOnTheScreen();
      expect(queryByText('Dra. Camila Rojas Navarro')).toBeNull();
    });

    test('busca por nombre sin distinguir tildes ni mayúsculas y permite restablecer filtros desde EmptyState', async () => {
      const { getByPlaceholderText, getByRole, getByText, queryByText } =
        await render(<EspecialidadesScreen />);

      const searchInput = getByPlaceholderText(
        'Buscar profesional por nombre',
      );

      await fireEvent.changeText(searchInput, 'SEBASTIAN morales');

      expect(getByText('Mostrando 1 de 10 profesionales')).toBeOnTheScreen();
      expect(getByText('Dr. Sebastián Morales Vega')).toBeOnTheScreen();
      expect(queryByText('Dra. Camila Rojas Navarro')).toBeNull();

      await fireEvent.changeText(searchInput, 'Nombre Inexistente');

      expect(getByText('Mostrando 0 de 10 profesionales')).toBeOnTheScreen();
      expect(getByText('No encontramos profesionales')).toBeOnTheScreen();

      await fireEvent.press(
        getByRole('button', { name: 'Restablecer filtros' }),
      );

      expect(getByText('Mostrando 10 de 10 profesionales')).toBeOnTheScreen();
      expect(searchInput.props.value).toBe('');
      expect(queryByText('No encontramos profesionales')).toBeNull();
    });
  });

  describe('Reserva de horas médicas', () => {
    beforeEach(() => {
      mockedUseLocalSearchParams.mockReturnValue({ id: 'prof-pediatria-1' });
    });

    test('muestra errores inline accesibles al enviar el formulario vacío sin crear reserva', async () => {
      const { getByRole, getByText } = await render(
        <ProfesionalDetailScreen />,
      );

      await fireEvent.press(
        getByRole('button', { name: 'Confirmar reserva' }),
      );

      const timeError = getByText('Debes seleccionar un horario de atención.');
      const nameError = getByText('Ingresa el nombre completo del paciente.');
      const rutError = getByText('Ingresa el RUT del paciente.');
      const notesError = getByText('Ingresa el motivo de la consulta.');

      expect(timeError).toBeOnTheScreen();
      expect(nameError).toBeOnTheScreen();
      expect(rutError).toBeOnTheScreen();
      expect(notesError).toBeOnTheScreen();
      expect(timeError.parent?.props.accessibilityRole).toBe('alert');
      expect(nameError.parent?.props.accessibilityRole).toBe('alert');
      expect(rutError.parent?.props.accessibilityRole).toBe('alert');
      expect(notesError.parent?.props.accessibilityRole).toBe('alert');
      expect(
        getByText('No pudimos confirmar tu reserva'),
      ).toBeOnTheScreen();
      expect(useMedicalStore.getState().appointments).toHaveLength(0);
    });

    test('muestra error de RUT al ingresar un RUT inválido y no confirma la reserva', async () => {
      const { getAllByText, getByLabelText, getByRole, queryByText } =
        await render(<ProfesionalDetailScreen />);

      await fireEvent.press(
        getByRole('button', { name: 'Horario 10:30 disponible' }),
      );
      await fireEvent.changeText(
        getByLabelText('Nombre completo del paciente, obligatorio'),
        'Carolina Muñoz Soto',
      );
      await fireEvent.changeText(
        getByLabelText('RUT del paciente, obligatorio'),
        '123456789',
      );
      await fireEvent.changeText(
        getByLabelText('Motivo de consulta, obligatorio'),
        'Control pediátrico anual y revisión general.',
      );

      await fireEvent.press(
        getByRole('button', { name: 'Confirmar reserva' }),
      );

      const rutErrors = getAllByText(
        'Ingresa un RUT chileno válido (ej. 12.345.678-5).',
      );
      expect(rutErrors.length).toBeGreaterThanOrEqual(1);
      expect(rutErrors[0]).toBeOnTheScreen();
      expect(rutErrors[0]?.parent?.props.accessibilityRole).toBe('alert');
      expect(queryByText('Reserva confirmada')).toBeNull();
      expect(useMedicalStore.getState().appointments).toHaveLength(0);
    });

    test('confirma la reserva al completar el formulario y deja el horario ocupado y deshabilitado', async () => {
      const firstRender = await render(<ProfesionalDetailScreen />);

      await fireEvent.press(
        firstRender.getByRole('button', {
          name: 'Miércoles 9 de diciembre, 7 horarios disponibles',
        }),
      );
      await fireEvent.press(
        firstRender.getByRole('button', { name: 'Horario 10:30 disponible' }),
      );
      await fireEvent.changeText(
        firstRender.getByLabelText('Nombre completo del paciente, obligatorio'),
        'Carolina Muñoz Soto',
      );
      await fireEvent.changeText(
        firstRender.getByLabelText('RUT del paciente, obligatorio'),
        '123456785',
      );
      await fireEvent.changeText(
        firstRender.getByLabelText('Motivo de consulta, obligatorio'),
        'Control niño sano y calendario de vacunas.',
      );

      await fireEvent.press(
        firstRender.getByRole('button', { name: 'Confirmar reserva' }),
      );

      await waitFor(() => {
        expect(firstRender.getByText('Reserva confirmada')).toBeOnTheScreen();
      });

      expect(firstRender.getByText('Carolina Muñoz Soto')).toBeOnTheScreen();
      expect(firstRender.getByText('12.345.678-5')).toBeOnTheScreen();
      expect(
        firstRender.getByText('Miércoles 9 de diciembre'),
      ).toBeOnTheScreen();
      expect(firstRender.getByText('10:30 hrs')).toBeOnTheScreen();

      const storedAppointments = useMedicalStore.getState().appointments;
      expect(storedAppointments).toHaveLength(1);
      expect(
        isSlotAvailable(
          storedAppointments,
          'prof-pediatria-1',
          '2026-12-09',
          '10:30',
        ),
      ).toBe(false);

      await firstRender.unmount();

      const secondRender = await render(<ProfesionalDetailScreen />);
      await fireEvent.press(
        secondRender.getByRole('button', {
          name: 'Miércoles 9 de diciembre, 6 horarios disponibles',
        }),
      );

      const occupiedSlot = secondRender.getByRole('button', {
        name: 'Horario 10:30 ocupado',
      });
      expect(occupiedSlot).toBeDisabled();
      expect(secondRender.getByText('Ocupado')).toBeOnTheScreen();
    });
  });

  describe('Mis Horas y cancelación', () => {
    test('muestra el estado vacío cuando no existen horas agendadas', async () => {
      const { getByRole, getByText } = await render(<MisHorasScreen />);

      expect(getByText('0 horas médicas agendadas')).toBeOnTheScreen();
      expect(getByText('No tienes horas agendadas')).toBeOnTheScreen();
      expect(
        getByRole('button', { name: 'Explorar especialidades' }),
      ).toBeOnTheScreen();
    });

    test('abre el modal al presionar Cancelar hora, confirma la cancelación, muestra banner y libera el horario', async () => {
      const bookingResult = await useMedicalStore.getState().bookAppointment(
        {
          professionalId: 'prof-cardiologia-1',
          patientName: 'Marta Paredes Ríos',
          patientRut: '12.345.678-5',
          date: '2026-12-09',
          time: '15:00',
          notes: 'Evaluación preventiva de presión arterial.',
        },
        REFERENCE_DATE,
      );

      expect(bookingResult.ok).toBe(true);
      expect(
        isSlotAvailable(
          useMedicalStore.getState().appointments,
          'prof-cardiologia-1',
          '2026-12-09',
          '15:00',
        ),
      ).toBe(false);

      const { getByRole, getByText, queryByText } = await render(
        <MisHorasScreen />,
      );

      expect(getByText('1 hora médica agendada')).toBeOnTheScreen();
      expect(getByText('Dr. Cristián Valenzuela Soto')).toBeOnTheScreen();

      await fireEvent.press(
        getByRole('button', {
          name: 'Cancelar hora con Dr. Cristián Valenzuela Soto el Miércoles 9 de diciembre a las 15:00',
        }),
      );

      expect(
        getByRole('header', { name: 'Cancelar hora médica' }),
      ).toBeOnTheScreen();

      await fireEvent.press(
        getByRole('button', { name: 'Sí, cancelar hora' }),
      );

      await waitFor(() => {
        expect(getByText('Hora cancelada')).toBeOnTheScreen();
      });

      expect(
        getByText(
          'Tu hora con Dr. Cristián Valenzuela Soto del Miércoles 9 de diciembre a las 15:00 hrs fue cancelada. El horario volvió a quedar disponible.',
        ),
      ).toBeOnTheScreen();
      expect(getByText('0 horas médicas agendadas')).toBeOnTheScreen();
      expect(getByText('No tienes horas agendadas')).toBeOnTheScreen();
      expect(queryByText('Marta Paredes Ríos')).toBeNull();
      expect(
        isSlotAvailable(
          useMedicalStore.getState().appointments,
          'prof-cardiologia-1',
          '2026-12-09',
          '15:00',
        ),
      ).toBe(true);
    });
  });
});
