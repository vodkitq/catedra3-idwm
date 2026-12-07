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

import { AppButton } from './AppButton';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface EmptyStateProps {
  icon?: IoniconName;
  title: string;
  message: string;
  actionLabel?: string;
  onActionPress?: () => void;
  actionAccessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function EmptyState({
  icon = 'search-outline',
  title,
  message,
  actionLabel,
  onActionPress,
  actionAccessibilityHint,
  style,
  testID,
}: EmptyStateProps) {
  return (
    <View testID={testID} style={[styles.container, style]}>
      <View
        style={styles.iconCircle}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Ionicons
          name={icon}
          size={26}
          color={colors.primary}
          accessible={false}
          importantForAccessibility="no"
        />
      </View>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onActionPress && (
        <AppButton
          label={actionLabel}
          onPress={onActionPress}
          variant="outline"
          icon="refresh-outline"
          accessibilityHint={actionAccessibilityHint}
          style={styles.actionButton}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxs,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.text,
    textAlign: 'center',
  },
  message: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: spacing.xs,
  },
});
