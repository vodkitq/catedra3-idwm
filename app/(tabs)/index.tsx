import { useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { FeedbackBanner } from '@/components/ui/FeedbackBanner';
import { getProfessionalAvatar } from '@/constants/avatars';
import { CLINIC_INFO } from '@/constants/clinic';
import {
  formatDateSpanish,
  getNextUpcomingAppointment,
} from '@/lib/schedule';
import { useMedicalStore } from '@/store/useMedicalStore';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();

  const specialties = useMedicalStore((state) => state.specialties);
  const professionals = useMedicalStore((state) => state.professionals);
  const appointments = useMedicalStore((state) => state.appointments);
  const isHydrated = useMedicalStore((state) => state.isHydrated);
  const isLoading = useMedicalStore((state) => state.isLoading);
  const error = useMedicalStore((state) => state.error);
  const clearError = useMedicalStore((state) => state.clearError);

  const activeAppointmentsCount = useMemo(
    () =>
      appointments.filter((appointment) => appointment.status === 'confirmada')
        .length,
    [appointments],
  );

  const nextAppointment = useMemo(
    () => getNextUpcomingAppointment(appointments),
    [appointments],
  );

  const nextProfessional = useMemo(() => {
    if (!nextAppointment) {
      return null;
    }
    return (
      professionals.find(
        (professional) => professional.id === nextAppointment.professionalId,
      ) ?? null
    );
  }, [nextAppointment, professionals]);

  const professionalsCountBySpecialty = useMemo(() => {
    const counts = new Map<string, number>();
    for (const professional of professionals) {
      counts.set(
        professional.specialtyId,
        (counts.get(professional.specialtyId) ?? 0) + 1,
      );
    }
    return counts;
  }, [professionals]);

  const activeCountBadgeLabel =
    activeAppointmentsCount === 0
      ? 'Sin horas'
      : activeAppointmentsCount === 1
        ? '1 activa'
        : `${activeAppointmentsCount} activas`;

  const activeCountDescription =
    activeAppointmentsCount === 0
      ? 'Aún no tienes horas activas registradas.'
      : activeAppointmentsCount === 1
        ? 'Tienes 1 hora médica confirmada.'
        : `Tienes ${activeAppointmentsCount} horas médicas confirmadas.`;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandHeader}>
          <View style={styles.brandBadge}>
            <Ionicons
              name="medical-outline"
              size={16}
              color={colors.secondary}
              accessible={false}
              importantForAccessibility="no"
            />
            <Text style={styles.brandBadgeText}>{CLINIC_INFO.city}</Text>
          </View>
          <Text style={styles.clinicName} accessibilityRole="header">
            {CLINIC_INFO.name}
          </Text>
          <Text style={styles.clinicSubtitle}>{CLINIC_INFO.subtitle}</Text>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>Bienvenida</Text>
          <Text style={styles.heroTitle}>
            Gestiona tus atenciones médicas de forma clara y sin esperas.
          </Text>
          <Text style={styles.heroDescription}>{CLINIC_INFO.tagline}</Text>
        </View>

        {error && (
          <FeedbackBanner
            variant="error"
            title="Aviso de sincronización"
            message={error}
            onDismiss={clearError}
            dismissAccessibilityLabel="Cerrar aviso de error"
          />
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Próxima hora médica
          </Text>

          {!isHydrated || isLoading ? (
            <View
              style={styles.loadingCard}
              accessibilityLiveRegion="polite"
              accessibilityState={{ busy: true }}
            >
              <ActivityIndicator
                size="small"
                color={colors.primary}
                accessible={false}
                importantForAccessibility="no"
              />
              <Text style={styles.loadingCardText}>
                Consultando tus próximas atenciones...
              </Text>
            </View>
          ) : nextAppointment ? (
            <View style={styles.upcomingCard}>
              <View style={styles.upcomingHeader}>
                <View style={styles.upcomingHeaderText}>
                  <Text style={styles.upcomingEyebrow}>Confirmada</Text>
                  <Text style={styles.upcomingDate}>
                    {formatDateSpanish(nextAppointment.date)}
                  </Text>
                </View>
                <View style={styles.upcomingTimePill}>
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={colors.primary}
                    accessible={false}
                    importantForAccessibility="no"
                  />
                  <Text style={styles.upcomingTimeText}>
                    {nextAppointment.time} hrs
                  </Text>
                </View>
              </View>

              <View style={styles.upcomingBody}>
                <View style={styles.upcomingProfessionalRow}>
                  {nextProfessional ? (
                    <Image
                      source={getProfessionalAvatar(nextProfessional.avatarKey)}
                      style={styles.upcomingAvatar}
                      resizeMode="cover"
                      accessible
                      accessibilityRole="image"
                      accessibilityLabel={`Fotografía de ${nextAppointment.professionalName}`}
                    />
                  ) : (
                    <View
                      style={styles.upcomingAvatarFallback}
                      accessible={false}
                      importantForAccessibility="no-hide-descendants"
                    >
                      <Ionicons
                        name="person-outline"
                        size={22}
                        color={colors.primary}
                        accessible={false}
                        importantForAccessibility="no"
                      />
                    </View>
                  )}

                  <View style={styles.upcomingProfessionalInfo}>
                    <Badge
                      label={nextAppointment.specialtyName}
                      variant="primary"
                      accessibilityLabel={`Especialidad ${nextAppointment.specialtyName}`}
                    />
                    <Text style={styles.upcomingProfessionalName}>
                      {nextAppointment.professionalName}
                    </Text>
                  </View>
                </View>

                <View style={styles.upcomingPatientRow}>
                  <Ionicons
                    name="person-circle-outline"
                    size={18}
                    color={colors.textMuted}
                    accessible={false}
                    importantForAccessibility="no"
                  />
                  <Text style={styles.upcomingPatientText}>
                    Paciente: {nextAppointment.patientName}
                  </Text>
                </View>

                <AppButton
                  label="Ver mis horas"
                  variant="primary"
                  icon="calendar-outline"
                  fullWidth
                  onPress={() => router.push('/(tabs)/mis-horas')}
                  accessibilityHint="Abre el listado completo de tus horas médicas agendadas"
                />
              </View>
            </View>
          ) : (
            <View style={styles.emptyNextCard}>
              <View
                style={styles.nextAppointmentIconWrap}
                accessible={false}
                importantForAccessibility="no-hide-descendants"
              >
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color={colors.primary}
                  accessible={false}
                  importantForAccessibility="no"
                />
              </View>
              <Text style={styles.nextAppointmentTitle}>
                Aún no tienes horas agendadas
              </Text>
              <Text style={styles.nextAppointmentText}>
                Elige una especialidad y un profesional en {CLINIC_INFO.name}{' '}
                para reservar tu próxima atención médica.
              </Text>
              <AppButton
                label="Reservar una hora"
                variant="primary"
                icon="arrow-forward"
                iconPosition="right"
                fullWidth
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/especialidades',
                    params: { specialtyId: 'todas' },
                  })
                }
                accessibilityHint="Abre el directorio de especialidades para agendar una consulta"
              />
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Accesos principales
          </Text>
          <View style={styles.shortcutsList}>
            <Pressable
              style={({ pressed }) => [
                styles.shortcutCard,
                pressed && styles.shortcutCardPressed,
              ]}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/especialidades',
                  params: { specialtyId: 'todas' },
                })
              }
              accessibilityRole="button"
              accessibilityLabel={`Especialidades médicas, ${specialties.length} áreas y ${professionals.length} profesionales`}
              accessibilityHint="Abre el listado completo de especialidades y profesionales"
              accessibilityState={{ disabled: false }}
            >
              <View
                style={[styles.shortcutIconBox, styles.primaryIconBox]}
                accessible={false}
                importantForAccessibility="no-hide-descendants"
              >
                <Ionicons
                  name="grid-outline"
                  size={22}
                  color={colors.primary}
                  accessible={false}
                  importantForAccessibility="no"
                />
              </View>
              <View style={styles.shortcutTextContainer}>
                <Text style={styles.shortcutTitle}>Especialidades médicas</Text>
                <Text style={styles.shortcutDescription}>
                  Explora {specialties.length} áreas clínicas y{' '}
                  {professionals.length} profesionales disponibles.
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textMuted}
                accessible={false}
                importantForAccessibility="no"
              />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.shortcutCard,
                pressed && styles.shortcutCardPressed,
              ]}
              onPress={() => router.push('/(tabs)/mis-horas')}
              accessibilityRole="button"
              accessibilityLabel={`Mis horas agendadas, ${activeCountDescription}`}
              accessibilityHint="Abre la gestión de tus horas médicas confirmadas"
              accessibilityState={{ disabled: false }}
            >
              <View
                style={[styles.shortcutIconBox, styles.secondaryIconBox]}
                accessible={false}
                importantForAccessibility="no-hide-descendants"
              >
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color={colors.secondary}
                  accessible={false}
                  importantForAccessibility="no"
                />
              </View>
              <View style={styles.shortcutTextContainer}>
                <View style={styles.shortcutTitleRow}>
                  <Text style={styles.shortcutTitle}>Mis horas agendadas</Text>
                  <Badge
                    label={activeCountBadgeLabel}
                    variant={
                      activeAppointmentsCount > 0 ? 'success' : 'neutral'
                    }
                  />
                </View>
                <Text style={styles.shortcutDescription}>
                  {activeCountDescription}
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textMuted}
                accessible={false}
                importantForAccessibility="no"
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Especialidades disponibles
            </Text>
            <Text style={styles.sectionCaption}>
              Toca una especialidad para filtrar
            </Text>
          </View>

          <View style={styles.specialtiesGrid}>
            {specialties.map((specialty) => {
              const professionalCount =
                professionalsCountBySpecialty.get(specialty.id) ?? 0;
              const professionalLabel =
                professionalCount === 1
                  ? '1 profesional'
                  : `${professionalCount} profesionales`;

              return (
                <Pressable
                  key={specialty.id}
                  onPress={() =>
                    router.push({
                      pathname: '/(tabs)/especialidades',
                      params: { specialtyId: specialty.id },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${specialty.name}, ${professionalLabel}`}
                  accessibilityHint={`Abre Especialidades filtradas por ${specialty.name}`}
                  accessibilityState={{ disabled: false }}
                  style={({ pressed }) => [
                    styles.specialtyItem,
                    pressed && styles.specialtyItemPressed,
                  ]}
                >
                  <View
                    style={styles.specialtyIconWrap}
                    accessible={false}
                    importantForAccessibility="no-hide-descendants"
                  >
                    <Ionicons
                      name={specialty.icon}
                      size={20}
                      color={colors.primary}
                      accessible={false}
                      importantForAccessibility="no"
                    />
                  </View>
                  <View style={styles.specialtyTextBlock}>
                    <Text style={styles.specialtyName}>{specialty.name}</Text>
                    <Text
                      style={styles.specialtyMeta}
                      numberOfLines={1}
                    >
                      {professionalLabel}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={18}
                    color={colors.textMuted}
                    accessible={false}
                    importantForAccessibility="no"
                  />
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle} accessibilityRole="header">
            Información del centro
          </Text>
          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.secondary}
              accessible={false}
              importantForAccessibility="no"
            />
            <Text style={styles.infoText}>
              {CLINIC_INFO.address}, {CLINIC_INFO.city}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons
              name="time-outline"
              size={18}
              color={colors.secondary}
              accessible={false}
              importantForAccessibility="no"
            />
            <View style={styles.infoScheduleBlock}>
              <Text style={styles.infoText}>
                {CLINIC_INFO.scheduleWeekdays}
              </Text>
              <Text style={styles.infoText}>
                {CLINIC_INFO.scheduleSaturday}
              </Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <Ionicons
              name="call-outline"
              size={18}
              color={colors.secondary}
              accessible={false}
              importantForAccessibility="no"
            />
            <Text style={styles.infoText}>{CLINIC_INFO.phone}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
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
  brandHeader: {
    gap: spacing.xs,
  },
  brandBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: colors.secondarySoft,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radius.pill,
  },
  brandBadgeText: {
    ...typography.caption,
    color: colors.secondary,
  },
  clinicName: {
    ...typography.display,
    color: colors.primary,
  },
  clinicSubtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  heroCard: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
  },
  heroEyebrow: {
    ...typography.label,
    color: colors.primarySoft,
    textTransform: 'uppercase',
  },
  heroTitle: {
    ...typography.title,
    color: colors.textOnPrimary,
  },
  heroDescription: {
    ...typography.body,
    color: colors.primarySoft,
    marginTop: spacing.xxs,
  },
  section: {
    gap: spacing.sm,
  },
  sectionHeaderRow: {
    gap: spacing.xxs,
  },
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  sectionCaption: {
    ...typography.caption,
    color: colors.textMuted,
  },
  loadingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  loadingCardText: {
    ...typography.body,
    color: colors.textMuted,
  },
  upcomingCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    borderColor: colors.primary,
    overflow: 'hidden',
  },
  upcomingHeader: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  upcomingHeaderText: {
    flex: 1,
    minWidth: 160,
    gap: 2,
  },
  upcomingEyebrow: {
    ...typography.caption,
    color: colors.primarySoft,
    textTransform: 'uppercase',
  },
  upcomingDate: {
    ...typography.cardTitle,
    color: colors.textOnPrimary,
  },
  upcomingTimePill: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
  },
  upcomingTimeText: {
    ...typography.label,
    color: colors.primary,
  },
  upcomingBody: {
    padding: spacing.md,
    gap: spacing.md,
  },
  upcomingProfessionalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  upcomingAvatar: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  upcomingAvatarFallback: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upcomingProfessionalInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  upcomingProfessionalName: {
    ...typography.cardTitle,
    color: colors.text,
  },
  upcomingPatientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  upcomingPatientText: {
    ...typography.bodyMedium,
    color: colors.text,
    flexShrink: 1,
  },
  emptyNextCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  nextAppointmentIconWrap: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextAppointmentTitle: {
    ...typography.cardTitle,
    color: colors.text,
  },
  nextAppointmentText: {
    ...typography.body,
    color: colors.textMuted,
  },
  shortcutsList: {
    gap: layout.cardGap,
  },
  shortcutCard: {
    minHeight: 68,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  shortcutCardPressed: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderStrong,
  },
  shortcutIconBox: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryIconBox: {
    backgroundColor: colors.primarySoft,
  },
  secondaryIconBox: {
    backgroundColor: colors.secondarySoft,
  },
  shortcutTextContainer: {
    flex: 1,
    gap: spacing.xxs,
  },
  shortcutTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  shortcutTitle: {
    ...typography.cardTitle,
    color: colors.text,
  },
  shortcutDescription: {
    ...typography.body,
    color: colors.textMuted,
  },
  specialtiesGrid: {
    gap: spacing.sm,
  },
  specialtyItem: {
    minHeight: 56,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  specialtyItemPressed: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderStrong,
  },
  specialtyIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  specialtyTextBlock: {
    flex: 1,
    gap: 2,
  },
  specialtyName: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  specialtyMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  infoTitle: {
    ...typography.label,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  infoScheduleBlock: {
    flex: 1,
    gap: spacing.xxs,
  },
  infoText: {
    ...typography.body,
    color: colors.text,
    flexShrink: 1,
  },
});
