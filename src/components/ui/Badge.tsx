import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

export type BadgeVariant =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'error'
  | 'neutral';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  icon?: IoniconName;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANT_TEXT_COLOR: Record<BadgeVariant, string> = {
  primary: colors.primary,
  secondary: colors.secondary,
  success: colors.success,
  warning: colors.warning,
  error: colors.error,
  neutral: colors.textMuted,
};

export function Badge({
  label,
  variant = 'primary',
  icon,
  accessibilityLabel,
  style,
  testID,
}: BadgeProps) {
  const foregroundColor = VARIANT_TEXT_COLOR[variant];

  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel ?? label}
      style={[styles.base, variantContainerStyles[variant], style]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={13}
          color={foregroundColor}
          accessible={false}
          importantForAccessibility="no"
        />
      )}
      <Text style={[styles.label, { color: foregroundColor }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  label: {
    ...typography.caption,
    fontWeight: '600',
    flexShrink: 1,
  },
});

const variantContainerStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoft,
  },
  secondary: {
    backgroundColor: colors.secondarySoft,
    borderColor: colors.secondarySoft,
  },
  success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.successSoft,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warningSoft,
  },
  error: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.errorSoft,
  },
  neutral: {
    backgroundColor: colors.background,
    borderColor: colors.border,
  },
});
