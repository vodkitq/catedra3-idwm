import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { getProfessionalAvatar } from '@/constants/avatars';
import { formatCurrencyCLP } from '@/lib/format';
import { formatDateSpanish } from '@/lib/schedule';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import type {
  Appointment,
  AppointmentStatus,
  AvatarKey,
} from '@/types/medical';

export interface AppointmentCardProps {
  appointment: Appointment;
  avatarKey?: AvatarKey;
  onCancel?: (appointment: Appointment) => void;
  isCancelling?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const STATUS_CONFIG: Record<
  AppointmentStatus,
  { label: string; variant: BadgeVariant }
> = {
  confirmada: { label: 'Confirmada', variant: 'success' },
  cancelada: { label: 'Cancelada', variant: 'error' },
  completada: { label: 'Completada', variant: 'neutral' },
};

export function AppointmentCard({
  appointment,
  avatarKey,
  onCancel,
  isCancelling = false,
  style,
  testID,
}: AppointmentCardProps) {
  const formattedDate = formatDateSpanish(appointment.date);
  const formattedFee = formatCurrencyCLP(appointment.consultationFee);
  const statusInfo = STATUS_CONFIG[appointment.status];

  return (
    <View testID={testID} style={[styles.card, style]}>
      <View style={styles.headerRow}>
        {avatarKey ? (
          <Image
            source={getProfessionalAvatar(avatarKey)}
            style={styles.avatar}
            resizeMode="cover"
            accessible
            accessibilityRole="image"
            accessibilityLabel={`Fotografía de ${appointment.professionalName}`}
          />
        ) : (
          <View
            style={styles.avatarFallback}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons
              name="person-outline"
              size={24}
              color={colors.primary}
              accessible={false}
              importantForAccessibility="no"
            />
          </View>
        )}

        <View style={styles.identityColumn}>
          <View style={styles.badgesRow}>
            <Badge
              label={appointment.specialtyName}
              variant="primary"
              accessibilityLabel={`Especialidad ${appointment.specialtyName}`}
            />
            <Badge
              label={statusInfo.label}
              variant={statusInfo.variant}
              icon={
                appointment.status === 'confirmada'
                  ? 'checkmark-circle-outline'
                  : undefined
              }
              accessibilityLabel={`Estado ${statusInfo.label}`}
            />
          </View>
          <Text style={styles.professionalName}>
            {appointment.professionalName}
          </Text>
        </View>
      </View>

      <View style={styles.scheduleBanner}>
        <View style={styles.scheduleColumn}>
          <View style={styles.scheduleRow}>
            <Ionicons
              name="calendar-outline"
              size={16}
              color={colors.primary}
              accessible={false}
              importantForAccessibility="no"
            />
            <Text style={styles.scheduleDate}>{formattedDate}</Text>
          </View>
          <View style={styles.scheduleRow}>
            <Ionicons
              name="time-outline"
              size={16}
              color={colors.primary}
              accessible={false}
              importantForAccessibility="no"
            />
            <Text style={styles.scheduleTime}>{appointment.time} hrs</Text>
          </View>
        </View>

        <View style={styles.feeBlock}>
          <Text style={styles.feeLabel}>Consulta</Text>
          <Text
            style={styles.feeValue}
            accessibilityLabel={`Valor de consulta ${formattedFee} pesos`}
          >
            {formattedFee}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.patientSection}>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Paciente</Text>
          <Text style={styles.infoValue}>{appointment.patientName}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>RUT</Text>
          <Text style={styles.infoValue}>{appointment.patientRut}</Text>
        </View>
        <View style={styles.notesBlock}>
          <Text style={styles.infoLabel}>Motivo de consulta</Text>
          <Text style={styles.notesText}>{appointment.notes}</Text>
        </View>
      </View>

      {appointment.status === 'confirmada' && onCancel && (
        <AppButton
          label="Cancelar hora"
          variant="danger"
          icon="close-circle-outline"
          fullWidth
          loading={isCancelling}
          disabled={isCancelling}
          onPress={() => onCancel(appointment)}
          accessibilityLabel={`Cancelar hora con ${appointment.professionalName} el ${formattedDate} a las ${appointment.time}`}
          accessibilityHint="Abre un diálogo de confirmación para cancelar esta reserva médica"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identityColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  professionalName: {
    ...typography.cardTitle,
    color: colors.text,
  },
  scheduleBanner: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  scheduleColumn: {
    flex: 1,
    minWidth: 170,
    gap: spacing.xxs,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  scheduleDate: {
    ...typography.bodyMedium,
    color: colors.text,
    flexShrink: 1,
  },
  scheduleTime: {
    ...typography.label,
    color: colors.primary,
  },
  feeBlock: {
    backgroundColor: colors.secondarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignItems: 'flex-end',
  },
  feeLabel: {
    ...typography.caption,
    color: colors.secondary,
  },
  feeValue: {
    ...typography.sectionTitle,
    color: colors.secondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  patientSection: {
    gap: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  infoLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
  },
  infoValue: {
    ...typography.bodyMedium,
    color: colors.text,
    flexShrink: 1,
    textAlign: 'right',
  },
  notesBlock: {
    gap: spacing.xxs,
    marginTop: spacing.xxs,
  },
  notesText: {
    ...typography.body,
    color: colors.text,
  },
});
