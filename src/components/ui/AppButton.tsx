import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export type AppButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'danger'
  | 'ghost';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  icon?: IoniconName;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANT_CONTENT_COLOR: Record<AppButtonVariant, string> = {
  primary: colors.textOnPrimary,
  secondary: colors.textOnPrimary,
  outline: colors.primary,
  danger: colors.textOnPrimary,
  ghost: colors.primary,
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconPosition = 'left',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: AppButtonProps) {
  const isDisabled = disabled || loading;
  const contentColor = VARIANT_CONTENT_COLOR[variant];

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={({ pressed }) => [
        styles.base,
        variantContainerStyles[variant],
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && variantPressedStyles[variant],
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={contentColor}
          accessible={false}
          importantForAccessibility="no"
        />
      ) : (
        icon &&
        iconPosition === 'left' && (
          <Ionicons
            name={icon}
            size={18}
            color={contentColor}
            accessible={false}
            importantForAccessibility="no"
          />
        )
      )}
      <Text style={[styles.label, { color: contentColor }]} numberOfLines={1}>
        {label}
      </Text>
      {!loading && icon && iconPosition === 'right' && (
        <Ionicons
          name={icon}
          size={18}
          color={contentColor}
          accessible={false}
          importantForAccessibility="no"
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    minWidth: layout.minTouchTarget,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    ...typography.bodyMedium,
    fontWeight: '600',
    flexShrink: 1,
  },
});

const variantContainerStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  outline: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  danger: {
    backgroundColor: colors.error,
    borderColor: colors.error,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: 'transparent',
  },
});

const variantPressedStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  secondary: {
    opacity: 0.88,
  },
  outline: {
    backgroundColor: colors.primarySoft,
  },
  danger: {
    opacity: 0.88,
  },
  ghost: {
    backgroundColor: colors.primarySoft,
  },
});
