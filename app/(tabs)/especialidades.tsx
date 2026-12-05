import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CLINIC_INFO } from '@/constants/clinic';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';
import type { MedicalDatabase } from '@/types/medical';

import rawDatabase from '../../data/db.json';

const database = rawDatabase as MedicalDatabase;

export default function EspecialidadesScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>{CLINIC_INFO.name}</Text>
          <Text style={styles.title}>Especialidades y Profesionales</Text>
          <Text style={styles.subtitle}>
            Directorio clínico base listo para explorar especialidades y equipo
            médico.
          </Text>
        </View>

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>{database.specialties.length}</Text>
            <Text style={styles.summaryLabel}>Especialidades</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryValue}>
              {database.professionals.length}
            </Text>
            <Text style={styles.summaryLabel}>Profesionales</Text>
          </View>
        </View>

        <View style={styles.placeholderCard}>
          <View style={styles.iconContainer}>
            <Ionicons name="medkit-outline" size={24} color={colors.primary} />
          </View>
          <Text style={styles.cardTitle}>Catálogo clínico preparado</Text>
          <Text style={styles.cardText}>
            La base local de especialidades, profesionales, aranceles y bloques
            horarios se encuentra configurada y lista para el listado
            interactivo de la siguiente fase.
          </Text>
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
  summaryRow: {
    flexDirection: 'row',
    gap: layout.cardGap,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xxs,
  },
  summaryValue: {
    ...typography.display,
    color: colors.primary,
  },
  summaryLabel: {
    ...typography.label,
    color: colors.textMuted,
  },
  placeholderCard: {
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
    backgroundColor: colors.primarySoft,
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
});
