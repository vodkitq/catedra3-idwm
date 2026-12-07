import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppointmentCard } from '@/components/medical/AppointmentCard';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { EmptyState } from '@/components/ui/EmptyState';
import { FeedbackBanner } from '@/components/ui/FeedbackBanner';
import { CLINIC_INFO } from '@/constants/clinic';
import {
  formatDateSpanish,
  sortAppointmentsChronologically,
} from '@/lib/schedule';
import { useMedicalStore } from '@/store/useMedicalStore';
import { colors, layout, spacing, typography } from '@/theme/tokens';
import type { Appointment, AvatarKey } from '@/types/medical';

function CardSeparator() {
  return <View style={styles.separator} />;
}

export default function MisHorasScreen() {
  const router = useRouter();

  const appointments = useMedicalStore((state) => state.appointments);
  const professionals = useMedicalStore((state) => state.professionals);
  const isHydrated = useMedicalStore((state) => state.isHydrated);
  const isLoading = useMedicalStore((state) => state.isLoading);
  const error = useMedicalStore((state) => state.error);
  const cancelAppointment = useMedicalStore((state) => state.cancelAppointment);
  const clearError = useMedicalStore((state) => state.clearError);

  const [appointmentToCancel, setAppointmentToCancel] =
    useState<Appointment | null>(null);
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const avatarByProfessionalId = useMemo(() => {
    const map = new Map<string, AvatarKey>();
    for (const professional of professionals) {
      map.set(professional.id, professional.avatarKey);
    }
    return map;
  }, [professionals]);

  const activeAppointments = useMemo(() => {
    const confirmed = appointments.filter(
      (appointment) => appointment.status === 'confirmada',
    );
    return sortAppointmentsChronologically(confirmed);
  }, [appointments]);

  const handleOpenCancelModal = useCallback((appointment: Appointment) => {
    setSuccessMessage(null);
    setAppointmentToCancel(appointment);
  }, []);

  const handleCloseCancelModal = useCallback(() => {
    if (!isCancelling) {
      setAppointmentToCancel(null);
    }
  }, [isCancelling]);

  const handleConfirmCancellation = useCallback(async () => {
    if (!appointmentToCancel || isCancelling) {
      return;
    }

    const target = appointmentToCancel;
    setIsCancelling(true);

    try {
      const cancelled = await cancelAppointment(target.id);
      if (cancelled) {
        const formattedDate = formatDateSpanish(target.date);
        setSuccessMessage(
          `Tu hora con ${target.professionalName} del ${formattedDate} a las ${target.time} hrs fue cancelada. El horario volvió a quedar disponible.`,
        );
      }
      setAppointmentToCancel(null);
    } finally {
      setIsCancelling(false);
    }
  }, [appointmentToCancel, cancelAppointment, isCancelling]);

  const handleExploreSpecialties = useCallback(() => {
    router.push({
      pathname: '/(tabs)/especialidades',
      params: { specialtyId: 'todas' },
    });
  }, [router]);

  const renderAppointmentItem = useCallback(
    ({ item }: ListRenderItemInfo<Appointment>) => (
      <AppointmentCard
        appointment={item}
        avatarKey={avatarByProfessionalId.get(item.professionalId)}
        onCancel={handleOpenCancelModal}
        isCancelling={isCancelling && appointmentToCancel?.id === item.id}
      />
    ),
    [
      avatarByProfessionalId,
      handleOpenCancelModal,
      isCancelling,
      appointmentToCancel,
    ],
  );

  const keyExtractor = useCallback((item: Appointment) => item.id, []);

  const countLabel =
    activeAppointments.length === 1
      ? '1 hora médica agendada'
      : `${activeAppointments.length} horas médicas agendadas`;

  const listHeader = (
    <View style={styles.headerContainer}>
      <View style={styles.titleBlock}>
        <Text style={styles.eyebrow}>{CLINIC_INFO.name}</Text>
        <Text style={styles.title} accessibilityRole="header">
          Mis Horas
        </Text>
        <Text style={styles.subtitle}>
          Consulta tus reservas confirmadas en orden cronológico o libera un
          horario cuando lo necesites.
        </Text>
      </View>

      <View style={styles.counterBar}>
        <Text style={styles.counterText} accessibilityLiveRegion="polite">
          {countLabel}
        </Text>
      </View>

      {error && (
        <FeedbackBanner
          variant="error"
          title="No fue posible actualizar tus reservas"
          message={error}
          onDismiss={clearError}
          dismissAccessibilityLabel="Cerrar aviso de error"
        />
      )}

      {successMessage && (
        <FeedbackBanner
          variant="success"
          title="Hora cancelada"
          message={successMessage}
          onDismiss={() => setSuccessMessage(null)}
          dismissAccessibilityLabel="Cerrar confirmación de cancelación"
        />
      )}
    </View>
  );

  if (!isHydrated || isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View
          style={styles.loadingContainer}
          accessibilityLiveRegion="polite"
          accessibilityState={{ busy: true }}
        >
          <ActivityIndicator
            size="large"
            color={colors.primary}
            accessible={false}
            importantForAccessibility="no"
          />
          <Text style={styles.loadingText}>Cargando tus horas médicas...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const cancelModalDetails = appointmentToCancel
    ? `${appointmentToCancel.professionalName}\n${formatDateSpanish(appointmentToCancel.date)} · ${appointmentToCancel.time} hrs`
    : undefined;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={activeAppointments}
        renderItem={renderAppointmentItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-outline"
            title="No tienes horas agendadas"
            message="Cuando reserves una atención en Centro Médico Snoopy, verás aquí todos los detalles de tus citas confirmadas."
            actionLabel="Explorar especialidades"
            onActionPress={handleExploreSpecialties}
            actionAccessibilityHint="Abre el directorio de especialidades para reservar una hora médica"
          />
        }
        ItemSeparatorComponent={CardSeparator}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
      />

      <ConfirmModal
        visible={appointmentToCancel !== null}
        title="Cancelar hora médica"
        description="Si confirmas esta acción, la reserva será cancelada y el horario quedará disponible nuevamente."
        details={cancelModalDetails}
        cancelLabel="Mantener hora"
        confirmLabel="Sí, cancelar hora"
        confirmVariant="danger"
        isLoading={isCancelling}
        onCancel={handleCloseCancelModal}
        onConfirm={() => {
          void handleConfirmCancellation();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: layout.screenPaddingVertical,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  headerContainer: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  eyebrow: {
    ...typography.label,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.title,
    color: colors.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  counterBar: {
    paddingVertical: spacing.xxs,
  },
  counterText: {
    ...typography.label,
    color: colors.textMuted,
  },
  separator: {
    height: layout.cardGap,
  },
  loadingContainer: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    gap: spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
