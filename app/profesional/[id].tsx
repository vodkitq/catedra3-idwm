import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export default function ProfesionalDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const professionalId = typeof id === 'string' && id.length > 0 ? id : 'sin-id';

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.iconContainer}>
            <Ionicons name="person-outline" size={24} color={colors.primary} />
          </View>
          <Text style={styles.eyebrow}>Ruta dinámica Stack</Text>
          <Text style={styles.title}>Perfil y reserva de profesional</Text>
          <Text style={styles.body}>
            Esta pantalla base recibirá el detalle clínico del profesional y el
            selector de fecha y horario en las siguientes fases.
          </Text>
          <View style={styles.idPill}>
            <Text style={styles.idPillText}>Identificador: {professionalId}</Text>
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
  },
  card: {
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
  eyebrow: {
    ...typography.label,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.title,
    color: colors.primary,
  },
  body: {
    ...typography.body,
    color: colors.textMuted,
  },
  idPill: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  idPillText: {
    ...typography.caption,
    color: colors.secondary,
  },
});
