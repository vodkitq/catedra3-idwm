import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { FeedbackBanner } from '@/components/ui/FeedbackBanner';
import { FormField } from '@/components/ui/FormField';
import { getProfessionalAvatar } from '@/constants/avatars';
import { formatCurrencyCLP } from '@/lib/format';
import {
  formatDateSpanish,
  getProfessionalAvailableDates,
  isPastDateTime,
  isSlotAvailable,
  parseLocalDate,
} from '@/lib/schedule';
import {
  cleanRut,
  formatRut,
  validateBookingForm,
  type BookingFieldErrors,
  type BookingRequestInput,
} from '@/lib/validation';
import { useMedicalStore } from '@/store/useMedicalStore';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';
import type { Appointment } from '@/types/medical';

const MAX_NOTES_LENGTH = 300;
const IOS_HEADER_HEIGHT = 44;
const SHORT_WEEKDAYS: readonly string[] = [
  'Dom',
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
];
const SHORT_MONTHS: readonly string[] = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

interface DateChipMeta {
  weekdayShort: string;
  dayNumber: string;
  monthShort: string;
  fullLabel: string;
}

function getDateChipMeta(isoDate: string): DateChipMeta {
  const parsed = parseLocalDate(isoDate);
  if (!parsed) {
    return {
      weekdayShort: '',
      dayNumber: isoDate,
      monthShort: '',
      fullLabel: isoDate,
    };
  }

  return {
    weekdayShort: SHORT_WEEKDAYS[parsed.getDay()] ?? '',
    dayNumber: String(parsed.getDate()),
    monthShort: SHORT_MONTHS[parsed.getMonth()] ?? '',
    fullLabel: formatDateSpanish(isoDate),
  };
}

export default function ProfesionalDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const professionalId = typeof rawId === 'string' ? rawId.trim() : '';

  const professionals = useMedicalStore((state) => state.professionals);
  const appointments = useMedicalStore((state) => state.appointments);
  const isHydrated = useMedicalStore((state) => state.isHydrated);
  const isLoading = useMedicalStore((state) => state.isLoading);
  const storeError = useMedicalStore((state) => state.error);
  const bookAppointment = useMedicalStore((state) => state.bookAppointment);
  const clearError = useMedicalStore((state) => state.clearError);

  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);

  const professional = useMemo(
    () => professionals.find((item) => item.id === professionalId) ?? null,
    [professionals, professionalId],
  );

  const availableDates = useMemo(
    () => (professional ? getProfessionalAvailableDates(professional) : []),
    [professional],
  );

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [patientName, setPatientName] = useState<string>('');
  const [patientRut, setPatientRut] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<BookingFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedAppointment, setConfirmedAppointment] =
    useState<Appointment | null>(null);

  useEffect(() => {
    setSelectedDate('');
    setSelectedTime('');
    setPatientName('');
    setPatientRut('');
    setNotes('');
    setFieldErrors({});
    setFormError(null);
    setConfirmedAppointment(null);
  }, [professionalId]);

  useEffect(() => {
    if (availableDates.length === 0) {
      setSelectedDate('');
      return;
    }

    setSelectedDate((current) => {
      if (current && availableDates.includes(current)) {
        return current;
      }
      return availableDates[0] ?? '';
    });
  }, [availableDates]);

  const slotStates = useMemo(() => {
    if (!professional || !selectedDate) {
      return [];
    }

    return professional.availableSlots.map((slot) => {
      const booked = !isSlotAvailable(
        appointments,
        professional.id,
        selectedDate,
        slot,
      );
      const past = !booked && isPastDateTime(selectedDate, slot);

      return {
        time: slot,
        booked,
        past,
        available: !booked && !past,
      };
    });
  }, [professional, selectedDate, appointments]);

  const availableSlotsCount = useMemo(
    () => slotStates.filter((slot) => slot.available).length,
    [slotStates],
  );

  useEffect(() => {
    if (!selectedTime) {
      return;
    }

    const currentSlot = slotStates.find((item) => item.time === selectedTime);
    if (!currentSlot || !currentSlot.available) {
      setSelectedTime('');
    }
  }, [slotStates, selectedTime]);

  const clearFieldError = (field: keyof BookingFieldErrors) => {
    setFieldErrors((prev) => {
      if (!prev[field]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTime('');
    clearFieldError('date');
    clearFieldError('time');
    setFormError(null);
  };

  const handleSelectTime = (time: string) => {
    setSelectedTime(time);
    clearFieldError('time');
    setFormError(null);
  };

  const handlePatientNameChange = (value: string) => {
    setPatientName(value);
    clearFieldError('patientName');
    setFormError(null);
  };

  const handlePatientRutChange = (value: string) => {
    const cleaned = cleanRut(value).slice(0, 9);
    const formatted = cleaned.length >= 2 ? formatRut(cleaned) : cleaned;
    setPatientRut(formatted);
    clearFieldError('patientRut');
    setFormError(null);
  };

  const handlePatientRutBlur = () => {
    if (patientRut.trim().length > 0) {
      setPatientRut(formatRut(patientRut));
    }
  };

  const handleNotesChange = (value: string) => {
    setNotes(value);
    clearFieldError('notes');
    setFormError(null);
  };

  const handleConfirmBooking = async () => {
    if (!professional || isSubmitting) {
      return;
    }

    const bookingInput: BookingRequestInput = {
      professionalId: professional.id,
      date: selectedDate,
      time: selectedTime,
      patientName,
      patientRut,
      notes,
    };

    const validation = validateBookingForm(
      bookingInput,
      professionals,
      appointments,
    );

    if (!validation.isValid) {
      setFieldErrors(validation.fieldErrors);
      setFormError(
        validation.message ??
          'Revisa los campos marcados antes de confirmar tu reserva.',
      );
      return;
    }

    setIsSubmitting(true);
    setFieldErrors({});
    setFormError(null);

    try {
      const result = await bookAppointment(bookingInput);
      if (!result.ok) {
        setFieldErrors(result.fieldErrors);
        setFormError(result.error);
        return;
      }

      setConfirmedAppointment(result.appointment);
      setSelectedTime('');
      setPatientName('');
      setPatientRut('');
      setNotes('');
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isHydrated || isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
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
          <Text style={styles.loadingText}>
            Cargando agenda del profesional...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!professional) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <EmptyState
            icon="person-outline"
            title="Profesional no encontrado"
            message="No encontramos el perfil solicitado en nuestro directorio médico. Vuelve a Especialidades para elegir un profesional disponible."
            actionLabel="Volver a Especialidades"
            onActionPress={() => router.replace('/(tabs)/especialidades')}
            actionAccessibilityHint="Regresa al listado de especialidades y profesionales"
          />
        </ScrollView>
      </SafeAreaView>
    );
  }

  const formattedFee = formatCurrencyCLP(professional.consultationFee);

  if (confirmedAppointment) {
    const confirmedDate = formatDateSpanish(confirmedAppointment.date);
    const confirmedFee = formatCurrencyCLP(
      confirmedAppointment.consultationFee,
    );

    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <FeedbackBanner
            variant="success"
            title="Reserva confirmada"
            message="Tu hora médica quedó agendada y guardada en tu dispositivo."
          />

          <View style={styles.receiptCard}>
            <View style={styles.receiptHeader}>
              <Image
                source={getProfessionalAvatar(professional.avatarKey)}
                style={styles.receiptAvatar}
                resizeMode="cover"
                accessible
                accessibilityRole="image"
                accessibilityLabel={`Fotografía de ${professional.fullName}`}
              />
              <View style={styles.receiptIdentity}>
                <View style={styles.receiptBadges}>
                  <Badge
                    label={confirmedAppointment.specialtyName}
                    variant="primary"
                    accessibilityLabel={`Especialidad ${confirmedAppointment.specialtyName}`}
                  />
                  <Badge
                    label="Confirmada"
                    variant="success"
                    icon="checkmark-circle-outline"
                    accessibilityLabel="Estado Confirmada"
                  />
                </View>
                <Text
                  style={styles.receiptProfessionalName}
                  accessibilityRole="header"
                >
                  {confirmedAppointment.professionalName}
                </Text>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.receiptDetails}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Fecha</Text>
                <Text style={styles.receiptValue}>{confirmedDate}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Horario</Text>
                <Text style={styles.receiptValueHighlight}>
                  {confirmedAppointment.time} hrs
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Valor consulta</Text>
                <Text style={styles.receiptValue}>{confirmedFee}</Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>Paciente</Text>
                <Text style={styles.receiptValue}>
                  {confirmedAppointment.patientName}
                </Text>
              </View>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptLabel}>RUT</Text>
                <Text style={styles.receiptValue}>
                  {confirmedAppointment.patientRut}
                </Text>
              </View>
              <View style={styles.receiptNotesBlock}>
                <Text style={styles.receiptLabel}>Motivo de consulta</Text>
                <Text style={styles.receiptNotesText}>
                  {confirmedAppointment.notes}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.confirmationActions}>
            <AppButton
              label="Ver Mis Horas"
              variant="primary"
              icon="calendar-outline"
              fullWidth
              onPress={() => router.replace('/(tabs)/mis-horas')}
              accessibilityHint="Abre la pantalla Mis Horas con tus citas confirmadas"
            />
            <AppButton
              label="Volver a Especialidades"
              variant="outline"
              icon="grid-outline"
              fullWidth
              onPress={() => router.replace('/(tabs)/especialidades')}
              accessibilityHint="Regresa al directorio de especialidades y profesionales"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const keyboardBehavior =
    Platform.OS === 'ios'
      ? 'padding'
      : Platform.OS === 'android'
        ? 'height'
        : undefined;
  const keyboardVerticalOffset =
    Platform.OS === 'ios' ? insets.top + IOS_HEADER_HEIGHT : 0;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={keyboardBehavior}
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {storeError && (
            <FeedbackBanner
              variant="error"
              title="Aviso de almacenamiento"
              message={storeError}
              onDismiss={clearError}
              dismissAccessibilityLabel="Cerrar aviso de error"
            />
          )}

          <View style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <Image
                source={getProfessionalAvatar(professional.avatarKey)}
                style={styles.profileAvatar}
                resizeMode="cover"
                accessible
                accessibilityRole="image"
                accessibilityLabel={`Fotografía de ${professional.fullName}`}
              />
              <View style={styles.profileIdentity}>
                <Badge
                  label={professional.specialtyName}
                  variant="primary"
                  accessibilityLabel={`Especialidad ${professional.specialtyName}`}
                />
                <Text style={styles.profileName} accessibilityRole="header">
                  {professional.fullName}
                </Text>
              </View>
            </View>

            <Text style={styles.profileDescription}>
              {professional.description}
            </Text>

            <View style={styles.feeBanner}>
              <View style={styles.feeTextGroup}>
                <Ionicons
                  name="cash-outline"
                  size={18}
                  color={colors.secondary}
                  accessible={false}
                  importantForAccessibility="no"
                />
                <Text style={styles.feeLabel}>Valor de la consulta</Text>
              </View>
              <Text
                style={styles.feeAmount}
                accessibilityLabel={`Valor de la consulta ${formattedFee} pesos`}
              >
                {formattedFee}
              </Text>
            </View>
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.stepEyebrow}>Paso 1 de 3</Text>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Fecha de atención
              </Text>
              <Text style={styles.sectionHelper}>
                Selecciona el día en que deseas atenderte.
              </Text>
            </View>

            {availableDates.length === 0 ? (
              <FeedbackBanner
                variant="warning"
                title="Sin fechas próximas"
                message="Este profesional no tiene fechas próximas habilitadas en agenda."
              />
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.datesRow}
                keyboardShouldPersistTaps="handled"
              >
                {availableDates.map((date) => {
                  const isSelected = date === selectedDate;
                  const meta = getDateChipMeta(date);
                  const openCount = professional.availableSlots.filter(
                    (slot) =>
                      isSlotAvailable(
                        appointments,
                        professional.id,
                        date,
                        slot,
                      ) && !isPastDateTime(date, slot),
                  ).length;

                  return (
                    <Pressable
                      key={date}
                      onPress={() => handleSelectDate(date)}
                      accessibilityRole="button"
                      accessibilityLabel={`${meta.fullLabel}, ${openCount > 0 ? `${openCount} horarios disponibles` : 'sin horarios disponibles'}`}
                      accessibilityHint="Selecciona esta fecha para ver los horarios disponibles"
                      accessibilityState={{
                        selected: isSelected,
                        disabled: false,
                      }}
                      style={({ pressed }) => [
                        styles.dateButton,
                        isSelected && styles.dateButtonSelected,
                        pressed &&
                          (isSelected
                            ? styles.dateButtonSelectedPressed
                            : styles.dateButtonPressed),
                      ]}
                    >
                      <Text
                        style={[
                          styles.dateWeekday,
                          isSelected && styles.dateTextSelected,
                        ]}
                      >
                        {meta.weekdayShort}
                      </Text>
                      <Text
                        style={[
                          styles.dateDayNumber,
                          isSelected && styles.dateTextSelected,
                        ]}
                      >
                        {meta.dayNumber}
                      </Text>
                      <Text
                        style={[
                          styles.dateMonth,
                          isSelected && styles.dateTextSelected,
                        ]}
                      >
                        {meta.monthShort}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {selectedDate.length > 0 && (
              <Text
                style={styles.selectedDateSummary}
                accessibilityLiveRegion="polite"
              >
                Fecha seleccionada: {formatDateSpanish(selectedDate)}
              </Text>
            )}

            {fieldErrors.date && (
              <View
                style={styles.inlineErrorRow}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={colors.error}
                  accessible={false}
                  importantForAccessibility="no"
                />
                <Text style={styles.inlineErrorText}>{fieldErrors.date}</Text>
              </View>
            )}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.stepEyebrow}>Paso 2 de 3</Text>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Horario disponible
              </Text>
              <Text style={styles.sectionHelper}>
                Elige un bloque disponible para la fecha seleccionada.
              </Text>
            </View>

            {selectedDate.length > 0 && availableSlotsCount === 0 && (
              <FeedbackBanner
                variant="warning"
                title="Sin horarios libres en esta fecha"
                message="Todos los bloques de este día están ocupados o vencidos. Selecciona otra fecha disponible."
              />
            )}

            <View style={styles.slotsGrid}>
              {slotStates.map((slot) => {
                const isSelected = selectedTime === slot.time && slot.available;
                const isDisabled = !slot.available;
                const slotAccessibilityLabel = slot.booked
                  ? `Horario ${slot.time} ocupado`
                  : slot.past
                    ? `Horario ${slot.time} no disponible`
                    : `Horario ${slot.time} disponible`;

                return (
                  <Pressable
                    key={slot.time}
                    disabled={isDisabled}
                    onPress={() => handleSelectTime(slot.time)}
                    accessibilityRole="button"
                    accessibilityLabel={slotAccessibilityLabel}
                    accessibilityHint={
                      isDisabled
                        ? 'Este bloque horario no se puede seleccionar'
                        : 'Selecciona este horario para tu consulta'
                    }
                    accessibilityState={{
                      disabled: isDisabled,
                      selected: isSelected,
                    }}
                    style={({ pressed }) => [
                      styles.slotButton,
                      isSelected && styles.slotButtonSelected,
                      isDisabled && styles.slotButtonDisabled,
                      pressed &&
                        !isDisabled &&
                        (isSelected
                          ? styles.slotButtonSelectedPressed
                          : styles.slotButtonPressed),
                    ]}
                  >
                    <Text
                      style={[
                        styles.slotTimeText,
                        isSelected && styles.slotTimeTextSelected,
                        isDisabled && styles.slotTimeTextDisabled,
                      ]}
                    >
                      {slot.time}
                    </Text>
                    {slot.booked && (
                      <Text style={styles.slotStatusText}>Ocupado</Text>
                    )}
                    {slot.past && (
                      <Text style={styles.slotStatusText}>No disp.</Text>
                    )}
                  </Pressable>
                );
              })}
            </View>

            {fieldErrors.time && (
              <View
                style={styles.inlineErrorRow}
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
              >
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={colors.error}
                  accessible={false}
                  importantForAccessibility="no"
                />
                <Text style={styles.inlineErrorText}>{fieldErrors.time}</Text>
              </View>
            )}
          </View>

          <View style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <Text style={styles.stepEyebrow}>Paso 3 de 3</Text>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Datos del paciente
              </Text>
              <Text style={styles.sectionHelper}>
                Completa los datos requeridos para confirmar tu reserva.
              </Text>
            </View>

            <View style={styles.formFields}>
              <FormField
                label="Nombre completo del paciente"
                required
                value={patientName}
                onChangeText={handlePatientNameChange}
                placeholder="Ej. Carolina Muñoz Soto"
                autoCapitalize="words"
                autoCorrect={false}
                autoComplete="name"
                returnKeyType="next"
                error={fieldErrors.patientName}
                editable={!isSubmitting}
              />

              <FormField
                label="RUT del paciente"
                required
                value={patientRut}
                onChangeText={handlePatientRutChange}
                onBlur={handlePatientRutBlur}
                placeholder="Ej. 12.345.678-9"
                helperText="Ingresa el RUT chileno con dígito verificador (ej. 12.345.678-9)."
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={12}
                returnKeyType="next"
                error={fieldErrors.patientRut}
                editable={!isSubmitting}
              />

              <FormField
                label="Motivo de consulta"
                required
                value={notes}
                onChangeText={handleNotesChange}
                placeholder="Describe brevemente tus síntomas o el motivo de tu atención"
                multiline
                numberOfLines={4}
                maxLength={MAX_NOTES_LENGTH}
                showCharacterCount
                helperText="Mínimo 5 caracteres para orientar al profesional."
                error={fieldErrors.notes}
                editable={!isSubmitting}
              />
            </View>
          </View>

          {formError && (
            <FeedbackBanner
              variant="error"
              title="No pudimos confirmar tu reserva"
              message={formError}
              onDismiss={() => setFormError(null)}
              dismissAccessibilityLabel="Cerrar mensaje de validación"
            />
          )}

          <AppButton
            label="Confirmar reserva"
            variant="primary"
            icon="checkmark-circle-outline"
            fullWidth
            loading={isSubmitting}
            disabled={isSubmitting || availableDates.length === 0}
            onPress={() => {
              void handleConfirmBooking();
            }}
            accessibilityHint="Valida tus datos y registra la hora médica"
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardContainer: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: layout.screenPaddingVertical,
    paddingBottom: spacing.xxl,
    gap: layout.sectionGap,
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
  profileCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  profileAvatar: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  profileIdentity: {
    flex: 1,
    gap: spacing.xs,
  },
  profileName: {
    ...typography.title,
    color: colors.text,
  },
  profileDescription: {
    ...typography.body,
    color: colors.textMuted,
  },
  feeBanner: {
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  feeTextGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  feeLabel: {
    ...typography.bodyMedium,
    color: colors.secondary,
  },
  feeAmount: {
    ...typography.sectionTitle,
    color: colors.secondary,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionHeader: {
    gap: spacing.xxs,
  },
  stepEyebrow: {
    ...typography.caption,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.primary,
  },
  sectionHelper: {
    ...typography.body,
    color: colors.textMuted,
  },
  datesRow: {
    gap: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  dateButton: {
    minHeight: 72,
    minWidth: 76,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  dateButtonPressed: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderStrong,
  },
  dateButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dateButtonSelectedPressed: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  dateWeekday: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  dateDayNumber: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  dateMonth: {
    ...typography.caption,
    color: colors.textMuted,
  },
  dateTextSelected: {
    color: colors.textOnPrimary,
  },
  selectedDateSummary: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  slotButton: {
    minHeight: layout.minTouchTarget,
    minWidth: 96,
    flexGrow: 1,
    flexBasis: '29%',
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  slotButtonPressed: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  slotButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  slotButtonSelectedPressed: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  slotButtonDisabled: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    opacity: 0.72,
  },
  slotTimeText: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  slotTimeTextSelected: {
    color: colors.textOnPrimary,
  },
  slotTimeTextDisabled: {
    color: colors.textMuted,
  },
  slotStatusText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  inlineErrorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xxs,
  },
  inlineErrorText: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },
  formFields: {
    gap: spacing.md,
  },
  receiptCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  receiptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  receiptAvatar: {
    width: 68,
    height: 68,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  receiptIdentity: {
    flex: 1,
    gap: spacing.xs,
  },
  receiptBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  receiptProfessionalName: {
    ...typography.cardTitle,
    color: colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  receiptDetails: {
    gap: spacing.sm,
  },
  receiptRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  receiptLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  receiptValue: {
    ...typography.bodyMedium,
    color: colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },
  receiptValueHighlight: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.primary,
  },
  receiptNotesBlock: {
    gap: spacing.xxs,
    marginTop: spacing.xxs,
  },
  receiptNotesText: {
    ...typography.body,
    color: colors.text,
  },
  confirmationActions: {
    gap: spacing.sm,
  },
});
