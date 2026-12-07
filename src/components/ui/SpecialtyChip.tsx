import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface SpecialtyChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: IoniconName;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SpecialtyChip({
  label,
  selected,
  onPress,
  icon,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: SpecialtyChipProps) {
  const iconColor = selected ? colors.textOnPrimary : colors.primary;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={
        accessibilityHint ??
        (selected
          ? 'Especialidad seleccionada actualmente'
          : 'Filtra profesionales por esta especialidad')
      }
      accessibilityState={{ selected, disabled: false }}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : styles.unselected,
        pressed && (selected ? styles.selectedPressed : styles.unselectedPressed),
        style,
      ]}
    >
      {icon && (
        <Ionicons
          name={icon}
          size={16}
          color={iconColor}
          accessible={false}
          importantForAccessibility="no"
        />
      )}
      <Text
        style={[
          styles.label,
          selected ? styles.labelSelected : styles.labelUnselected,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  unselected: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
  },
  unselectedPressed: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderStrong,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  selectedPressed: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  label: {
    ...typography.label,
  },
  labelUnselected: {
    color: colors.text,
  },
  labelSelected: {
    color: colors.textOnPrimary,
  },
});
