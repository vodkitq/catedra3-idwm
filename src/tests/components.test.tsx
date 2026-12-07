import { useState } from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { useRouter } from 'expo-router';

import { BrandHeader } from '@/components/medical/BrandHeader';
import { ProfessionalCard } from '@/components/medical/ProfessionalCard';
import { AppButton } from '@/components/ui/AppButton';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { SearchInput } from '@/components/ui/SearchInput';
import { CLINIC_INFO } from '@/constants/clinic';
import type { Professional } from '@/types/medical';

const mockedUseRouter = jest.mocked(useRouter);

const sampleProfessional: Professional = {
  id: 'prof-cardiologia-1',
  fullName: 'Dr. Cristián Valenzuela Soto',
  specialtyId: 'esp-cardiologia',
  specialtyName: 'Cardiología',
  description:
    'Cardiólogo clínico con experiencia en hipertensión arterial y evaluación deportiva.',
  consultationFee: 48000,
  avatarKey: 'prof-cardiologia-1',
  availableDays: ['2026-12-09', '2026-12-11'],
  availableSlots: ['09:00', '10:30', '15:00'],
};

interface ControlledSearchProps {
  onChangeSpy: (text: string) => void;
}

function ControlledSearch({ onChangeSpy }: ControlledSearchProps) {
  const [query, setQuery] = useState('');

  const handleChange = (text: string) => {
    setQuery(text);
    onChangeSpy(text);
  };

  return (
    <SearchInput
      value={query}
      onChangeText={handleChange}
      placeholder="Buscar profesional"
      accessibilityLabel="Buscar profesional"
      clearAccessibilityLabel="Limpiar búsqueda"
    />
  );
}

describe('Componentes reutilizables de interfaz', () => {
  beforeEach(() => {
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
    jest.setSystemTime(new Date(2026, 11, 5, 10, 0, 0, 0));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('AppButton', () => {
    test('renderiza con rol accesible de botón y dispara onPress', async () => {
      const handlePress = jest.fn();
      const { getByRole, getByText } = await render(
        <AppButton label="Confirmar reserva" onPress={handlePress} />,
      );

      const button = getByRole('button', { name: 'Confirmar reserva' });
      expect(button).toBeOnTheScreen();
      expect(getByText('Confirmar reserva')).toBeOnTheScreen();
      expect(button).toBeEnabled();

      await fireEvent.press(button);
      expect(handlePress).toHaveBeenCalledTimes(1);
    });

    test('no dispara onPress cuando disabled es true', async () => {
      const handlePress = jest.fn();
      const { getByRole } = await render(
        <AppButton label="Continuar" onPress={handlePress} disabled />,
      );

      const button = getByRole('button', { name: 'Continuar' });
      expect(button).toBeDisabled();

      await fireEvent.press(button);
      expect(handlePress).not.toHaveBeenCalled();
    });

    test('no dispara onPress cuando loading es true', async () => {
      const handlePress = jest.fn();
      const { getByRole } = await render(
        <AppButton label="Guardando" onPress={handlePress} loading />,
      );

      const button = getByRole('button', { name: 'Guardando' });
      expect(button).toBeDisabled();
      expect(button).toBeBusy();

      await fireEvent.press(button);
      expect(handlePress).not.toHaveBeenCalled();
    });
  });

  describe('SearchInput', () => {
    test('notifica texto escrito, muestra el botón limpiar y limpia al presionarlo', async () => {
      const handleChangeText = jest.fn();
      const { getByPlaceholderText, getByRole, queryByRole } = await render(
        <ControlledSearch onChangeSpy={handleChangeText} />,
      );

      const input = getByPlaceholderText('Buscar profesional');
      expect(
        queryByRole('button', { name: 'Limpiar búsqueda' }),
      ).toBeNull();

      await fireEvent.changeText(input, 'Valenzuela');
      expect(handleChangeText).toHaveBeenCalledWith('Valenzuela');
      expect(input.props.value).toBe('Valenzuela');

      const clearButton = getByRole('button', { name: 'Limpiar búsqueda' });
      expect(clearButton).toBeOnTheScreen();

      await fireEvent.press(clearButton);
      expect(handleChangeText).toHaveBeenLastCalledWith('');
      expect(input.props.value).toBe('');
      expect(
        queryByRole('button', { name: 'Limpiar búsqueda' }),
      ).toBeNull();
    });
  });

  describe('ConfirmModal', () => {
    test('muestra título y mensaje cuando visible es true y ejecuta onCancel y onConfirm', async () => {
      const handleCancel = jest.fn();
      const handleConfirm = jest.fn();

      const { getByRole, getByText } = await render(
        <ConfirmModal
          visible
          title="Cancelar hora médica"
          description="El horario volverá a quedar disponible para otros pacientes."
          details="Dr. Cristián Valenzuela Soto · 15:00 hrs"
          cancelLabel="Mantener hora"
          confirmLabel="Sí, cancelar hora"
          onCancel={handleCancel}
          onConfirm={handleConfirm}
        />,
      );

      expect(
        getByRole('header', { name: 'Cancelar hora médica' }),
      ).toBeOnTheScreen();
      expect(
        getByText(
          'El horario volverá a quedar disponible para otros pacientes.',
        ),
      ).toBeOnTheScreen();
      expect(
        getByText('Dr. Cristián Valenzuela Soto · 15:00 hrs'),
      ).toBeOnTheScreen();

      await fireEvent.press(getByRole('button', { name: 'Mantener hora' }));
      expect(handleCancel).toHaveBeenCalledTimes(1);

      await fireEvent.press(
        getByRole('button', { name: 'Sí, cancelar hora' }),
      );
      expect(handleConfirm).toHaveBeenCalledTimes(1);
    });
  });

  describe('ProfessionalCard', () => {
    test('muestra nombre completo, especialidad, valor en CLP y dispara la acción de reservar', async () => {
      const handleReserve = jest.fn();
      const { getByRole, getByText } = await render(
        <ProfessionalCard
          professional={sampleProfessional}
          onReserve={handleReserve}
        />,
      );

      expect(getByText('Dr. Cristián Valenzuela Soto')).toBeOnTheScreen();
      expect(getByText('Cardiología')).toBeOnTheScreen();
      expect(getByText('$48.000')).toBeOnTheScreen();
      expect(getByText('Reservar hora')).toBeOnTheScreen();

      const reserveButton = getByRole('button', {
        name: 'Reservar hora con Dr. Cristián Valenzuela Soto',
      });
      await fireEvent.press(reserveButton);

      expect(handleReserve).toHaveBeenCalledTimes(1);
      expect(handleReserve).toHaveBeenCalledWith(sampleProfessional);
    });

    test('navega al detalle del profesional cuando no se pasa onReserve', async () => {
      const pushMock = jest.fn();
      mockedUseRouter.mockReturnValue({
        push: pushMock,
        replace: jest.fn(),
        back: jest.fn(),
      } as unknown as ReturnType<typeof useRouter>);

      const { getByRole } = await render(
        <ProfessionalCard professional={sampleProfessional} />,
      );

      const reserveButton = getByRole('button', {
        name: 'Reservar hora con Dr. Cristián Valenzuela Soto',
      });
      await fireEvent.press(reserveButton);

      expect(pushMock).toHaveBeenCalledWith('/profesional/prof-cardiologia-1');
    });
  });

  describe('BrandHeader', () => {
    test('renderiza el logotipo accesible con rol header y el mensaje de bienvenida', async () => {
      const { getByRole, getByText } = await render(<BrandHeader />);

      const brandLogoHeader = getByRole('header', { name: CLINIC_INFO.name });
      expect(brandLogoHeader).toBeOnTheScreen();
      expect(getByText('Bienvenida')).toBeOnTheScreen();
      expect(
        getByText(
          'Gestiona tus atenciones médicas de forma clara y sin esperas.',
        ),
      ).toBeOnTheScreen();
      expect(getByText(CLINIC_INFO.subtitle)).toBeOnTheScreen();
      expect(getByText(CLINIC_INFO.tagline)).toBeOnTheScreen();
    });
  });
});
