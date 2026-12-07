import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export type FeedbackBannerVariant = 'success' | 'warning' | 'error';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface FeedbackBannerProps {
  variant: FeedbackBannerVariant;
  message: string;
  title?: string;
  onDismiss?: () => void;
  dismissAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const VARIANT_CONFIG: Record<
  FeedbackBannerVariant,
  {
    icon: IoniconName;
    accentColor: string;
    backgroundColor: string;
  }
> = {
  success: {
    icon: 'checkmark-circle-outline',
    accentColor: colors.success,
    backgroundColor: colors.successSoft,
  },
  warning: {
    icon: 'warning-outline',
    accentColor: colors.warning,
    backgroundColor: colors.warningSoft,
  },
  error: {
    icon: 'alert-circle-outline',
    accentColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
};

export function FeedbackBanner({
  variant,
  message,
  title,
  onDismiss,
  dismissAccessibilityLabel = 'Cerrar mensaje',
  style,
  testID,
}: FeedbackBannerProps) {
  const config = VARIANT_CONFIG[variant];

  return (
    <View
      testID={testID}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.container,
        {
          backgroundColor: config.backgroundColor,
          borderColor: config.accentColor,
        },
        style,
      ]}
    >
      <Ionicons
        name={config.icon}
        size={22}
        color={config.accentColor}
        style={styles.icon}
        accessible={false}
        importantForAccessibility="no"
      />
      <View style={styles.content}>
        {title && (
          <Text style={[styles.title, { color: config.accentColor }]}>
            {title}
          </Text>
        )}
        <Text style={styles.message}>{message}</Text>
      </View>
      {onDismiss && (
        <Pressable
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel={dismissAccessibilityLabel}
          accessibilityHint="Oculta este aviso"
          accessibilityState={{ disabled: false }}
          style={({ pressed }) => [
            styles.dismissButton,
            pressed && styles.dismissButtonPressed,
          ]}
        >
          <Ionicons
            name="close"
            size={18}
            color={config.accentColor}
            accessible={false}
            importantForAccessibility="no"
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingVertical: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  icon: {
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  content: {
    flex: 1,
    gap: spacing.xxs,
    paddingRight: spacing.xs,
  },
  title: {
    ...typography.label,
  },
  message: {
    ...typography.body,
    color: colors.text,
  },
  dismissButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismissButtonPressed: {
    opacity: 0.7,
  },
});
