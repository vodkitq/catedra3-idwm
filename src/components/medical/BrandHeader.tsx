import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { CLINIC_INFO } from '@/constants/clinic';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export interface BrandHeaderProps {
  name?: string;
  subtitle?: string;
  city?: string;
  welcomeEyebrow?: string;
  welcomeTitle?: string;
  tagline?: string;
  showWelcomeCard?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function BrandHeader({
  name = CLINIC_INFO.name,
  subtitle = CLINIC_INFO.subtitle,
  city = CLINIC_INFO.city,
  welcomeEyebrow = 'Bienvenida',
  welcomeTitle = 'Gestiona tus atenciones médicas de forma clara y sin esperas.',
  tagline = CLINIC_INFO.tagline,
  showWelcomeCard = true,
  style,
  testID,
}: BrandHeaderProps) {
  return (
    <View testID={testID} style={[styles.wrapper, style]}>
      <View style={styles.brandHeader}>
        <View style={styles.brandTopRow}>
          <View
            style={styles.emblemBox}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
          >
            <Ionicons
              name="medkit-outline"
              size={22}
              color={colors.textOnPrimary}
              accessible={false}
              importantForAccessibility="no"
            />
          </View>
          <View style={styles.brandBadge}>
            <Ionicons
              name="medical-outline"
              size={15}
              color={colors.secondary}
              accessible={false}
              importantForAccessibility="no"
            />
            <Text style={styles.brandBadgeText}>{city}</Text>
          </View>
        </View>

        <Text style={styles.clinicName} accessibilityRole="header">
          {name}
        </Text>
        <Text style={styles.clinicSubtitle}>{subtitle}</Text>
      </View>

      {showWelcomeCard && (
        <View style={styles.heroCard}>
          <Text style={styles.heroEyebrow}>{welcomeEyebrow}</Text>
          <Text style={styles.heroTitle}>{welcomeTitle}</Text>
          <Text style={styles.heroDescription}>{tagline}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: layout.sectionGap,
  },
  brandHeader: {
    gap: spacing.xs,
  },
  brandTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xxs,
  },
  emblemBox: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadge: {
    alignSelf: 'center',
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
});
