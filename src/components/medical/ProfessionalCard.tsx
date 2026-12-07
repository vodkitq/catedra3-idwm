import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { Badge } from '@/components/ui/Badge';
import { getProfessionalAvatar } from '@/constants/avatars';
import { formatCurrencyCLP } from '@/lib/format';
import {
  formatDateSpanish,
  getAvailableSlotsForDate,
  getProfessionalAvailableDates,
} from '@/lib/schedule';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import type { Appointment, Professional } from '@/types/medical';

export interface ProfessionalCardProps {
  professional: Professional;
  appointments?: readonly Appointment[];
  onReserve?: (professional: Professional) => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

interface AvailabilitySummary {
  hasAvailability: boolean;
  label: string;
}

function getAvailabilitySummary(
  professional: Professional,
  appointments: readonly Appointment[],
): AvailabilitySummary {
  const upcomingDates = getProfessionalAvailableDates(professional);
  const datesWithSlots = upcomingDates.filter(
    (date) =>
      getAvailableSlotsForDate(professional, appointments, date).length > 0,
  );

  const nextDate = datesWithSlots[0];
  if (!nextDate) {
    return {
      hasAvailability: false,
      label: 'Sin horas disponibles próximamente',
    };
  }

  const dayWord = datesWithSlots.length === 1 ? 'día' : 'días';
  return {
    hasAvailability: true,
    label: `${datesWithSlots.length} ${dayWord} disponibles · Próx. ${formatDateSpanish(nextDate)}`,
  };
}

export function ProfessionalCard({
  professional,
  appointments = [],
  onReserve,
  style,
  testID,
}: ProfessionalCardProps) {
  const router = useRouter();
  const formattedFee = formatCurrencyCLP(professional.consultationFee);
  const availability = getAvailabilitySummary(professional, appointments);

  const handleReserve = () => {
    if (onReserve) {
      onReserve(professional);
      return;
    }

    router.push(`/profesional/${professional.id}`);
  };

  return (
    <View testID={testID} style={[styles.card, style]}>
      <View style={styles.headerRow}>
        <Image
          source={getProfessionalAvatar(professional.avatarKey)}
          style={styles.avatar}
          resizeMode="cover"
          accessible
          accessibilityRole="image"
          accessibilityLabel={`Fotografía de ${professional.fullName}`}
        />
        <View style={styles.identityColumn}>
          <Badge
            label={professional.specialtyName}
            variant="primary"
            accessibilityLabel={`Especialidad ${professional.specialtyName}`}
          />
          <Text style={styles.fullName}>{professional.fullName}</Text>
        </View>
      </View>

      <Text style={styles.description}>{professional.description}</Text>

      <View style={styles.divider} />

      <View style={styles.metaRow}>
        <View style={styles.availabilityBlock}>
          <Ionicons
            name="calendar-outline"
            size={16}
            color={availability.hasAvailability ? colors.success : colors.textMuted}
            accessible={false}
            importantForAccessibility="no"
          />
          <Text
            style={[
              styles.availabilityText,
              !availability.hasAvailability && styles.availabilityEmpty,
            ]}
          >
            {availability.label}
          </Text>
        </View>

        <View style={styles.feeBlock}>
          <Text style={styles.feeLabel}>Consulta</Text>
          <Text
            style={styles.feeValue}
            accessibilityLabel={`Valor de la consulta ${formattedFee} pesos`}
          >
            {formattedFee}
          </Text>
        </View>
      </View>

      <AppButton
        label="Reservar hora"
        variant="primary"
        icon="calendar-outline"
        fullWidth
        onPress={handleReserve}
        accessibilityLabel={`Reservar hora con ${professional.fullName}`}
        accessibilityHint={`Abre el perfil y horarios disponibles de ${professional.fullName}`}
      />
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
    width: 72,
    height: 72,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.primarySoft,
  },
  identityColumn: {
    flex: 1,
    gap: spacing.xs,
  },
  fullName: {
    ...typography.cardTitle,
    color: colors.text,
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  availabilityBlock: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  availabilityText: {
    ...typography.caption,
    color: colors.success,
    flexShrink: 1,
  },
  availabilityEmpty: {
    color: colors.textMuted,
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
});
