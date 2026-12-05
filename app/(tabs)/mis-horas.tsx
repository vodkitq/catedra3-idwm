import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CLINIC_INFO } from '@/constants/clinic';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export default function MisHorasScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>{CLINIC_INFO.name}</Text>
          <Text style={styles.title}>Mis Horas</Text>
          <Text style={styles.subtitle}>
            Revisa tus horas reservadas, horarios confirmados e historial de
            atenciones.
          </Text>
        </View>

        <View style={styles.emptyCard}>
          <View style={styles.iconContainer}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color={colors.secondary}
            />
          </View>
          <Text style={styles.cardTitle}>Sin horas registradas</Text>
          <Text style={styles.cardText}>
            Aquí aparecerán tus citas confirmadas una vez que se habilite el
            flujo de reserva médica.
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.secondaryButtonPressed,
            ]}
            onPress={() => router.push('/(tabs)/especialidades')}
            accessibilityRole="button"
            accessibilityLabel="Ir a Especialidades"
          >
            <Text style={styles.secondaryButtonText}>Ir a Especialidades</Text>
            <Ionicons name="arrow-forward" size={18} color={colors.primary} />
          </Pressable>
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
  header: {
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
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  iconContainer: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.sm,
    backgroundColor: colors.secondarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    ...typography.cardTitle,
    color: colors.text,
  },
  cardText: {
    ...typography.body,
    color: colors.textMuted,
  },
  secondaryButton: {
    minHeight: layout.minTouchTarget,
    marginTop: spacing.xs,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  secondaryButtonPressed: {
    backgroundColor: colors.border,
  },
  secondaryButtonText: {
    ...typography.bodyMedium,
    color: colors.primary,
  },
});
