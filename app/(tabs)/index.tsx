import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CLINIC_INFO } from '@/constants/clinic';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandHeader}>
          <View style={styles.brandBadge}>
            <Ionicons name="medical-outline" size={16} color={colors.secondary} />
            <Text style={styles.brandBadgeText}>{CLINIC_INFO.city}</Text>
          </View>
          <Text style={styles.clinicName}>{CLINIC_INFO.name}</Text>
          <Text style={styles.clinicSubtitle}>{CLINIC_INFO.subtitle}</Text>
        </View>

        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>Bienvenida</Text>
          <Text style={styles.heroTitle}>
            Gestiona tus atenciones médicas de forma clara y sin esperas.
          </Text>
          <Text style={styles.heroDescription}>{CLINIC_INFO.tagline}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accesos rápidos</Text>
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
              accessibilityLabel="Explorar especialidades y profesionales"
              accessibilityHint="Abre el listado completo de especialidades y profesionales"
              accessibilityState={{ disabled: false }}
            >
              <View style={[styles.shortcutIconBox, styles.primaryIconBox]}>
                <Ionicons name="grid-outline" size={22} color={colors.primary} />
              </View>
              <View style={styles.shortcutTextContainer}>
                <Text style={styles.shortcutTitle}>Especialidades</Text>
                <Text style={styles.shortcutDescription}>
                  Conoce nuestras 5 áreas clínicas y equipo médico disponible.
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textMuted}
              />
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.shortcutCard,
                pressed && styles.shortcutCardPressed,
              ]}
              onPress={() => router.push('/(tabs)/mis-horas')}
              accessibilityRole="button"
              accessibilityLabel="Revisar mis horas médicas"
            >
              <View style={[styles.shortcutIconBox, styles.secondaryIconBox]}>
                <Ionicons
                  name="calendar-outline"
                  size={22}
                  color={colors.secondary}
                />
              </View>
              <View style={styles.shortcutTextContainer}>
                <Text style={styles.shortcutTitle}>Mis Horas</Text>
                <Text style={styles.shortcutDescription}>
                  Consulta el estado y detalle de tus reservas médicas.
                </Text>
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.textMuted}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Próxima hora médica</Text>
          <View style={styles.nextAppointmentCard}>
            <View style={styles.nextAppointmentIconWrap}>
              <Ionicons
                name="time-outline"
                size={22}
                color={colors.primary}
              />
            </View>
            <Text style={styles.nextAppointmentTitle}>
              Aún no tienes horas agendadas
            </Text>
            <Text style={styles.nextAppointmentText}>
              Cuando reserves una consulta en {CLINIC_INFO.name}, verás aquí un
              resumen con fecha, horario y profesional asignado.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.primaryButtonPressed,
              ]}
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/especialidades',
                  params: { specialtyId: 'todas' },
                })
              }
              accessibilityRole="button"
              accessibilityLabel="Ver especialidades disponibles"
              accessibilityHint="Abre el directorio de especialidades y profesionales disponibles"
              accessibilityState={{ disabled: false }}
            >
              <Text style={styles.primaryButtonText}>
                Ver especialidades disponibles
              </Text>
              <Ionicons
                name="arrow-forward"
                size={18}
                color={colors.textOnPrimary}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Información del centro</Text>
          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.secondary}
            />
            <Text style={styles.infoText}>
              {CLINIC_INFO.address}, {CLINIC_INFO.city}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={colors.secondary} />
            <View style={styles.infoScheduleBlock}>
              <Text style={styles.infoText}>{CLINIC_INFO.scheduleWeekdays}</Text>
              <Text style={styles.infoText}>{CLINIC_INFO.scheduleSaturday}</Text>
            </View>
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
  sectionTitle: {
    ...typography.sectionTitle,
    color: colors.text,
  },
  shortcutsList: {
    gap: layout.cardGap,
  },
  shortcutCard: {
    minHeight: layout.minTouchTarget,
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
  shortcutTitle: {
    ...typography.cardTitle,
    color: colors.text,
  },
  shortcutDescription: {
    ...typography.body,
    color: colors.textMuted,
  },
  nextAppointmentCard: {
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
  primaryButton: {
    minHeight: layout.minTouchTarget,
    marginTop: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  primaryButtonPressed: {
    backgroundColor: colors.primaryDark,
  },
  primaryButtonText: {
    ...typography.bodyMedium,
    color: colors.textOnPrimary,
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
