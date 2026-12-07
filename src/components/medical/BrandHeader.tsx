import { Ionicons } from '@expo/vector-icons';
import {
  Image,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { CLINIC_INFO } from '@/constants/clinic';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

const BRAND_LOGO_SOURCE: ImageSourcePropType = require('../../../assets/logo-header.png');
const LOGO_ASPECT_RATIO = 705 / 305;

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
        <View style={styles.brandBadge}>
          <Ionicons
            name="location-outline"
            size={14}
            color={colors.secondary}
            accessible={false}
            importantForAccessibility="no"
          />
          <Text style={styles.brandBadgeText}>{city}</Text>
        </View>

        <View
          style={styles.logoFrame}
          accessible
          accessibilityRole="header"
          accessibilityLabel={name}
        >
          <Image
            source={BRAND_LOGO_SOURCE}
            style={styles.logoImage}
            resizeMode="contain"
            accessible={false}
            importantForAccessibility="no"
          />
        </View>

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
  brandBadge: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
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
    flexShrink: 1,
  },
  logoFrame: {
    width: '100%',
    maxWidth: 244,
    marginTop: spacing.xxs,
  },
  logoImage: {
    width: '100%',
    height: undefined,
    aspectRatio: LOGO_ASPECT_RATIO,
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
