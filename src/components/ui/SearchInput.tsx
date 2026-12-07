import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

export interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  clearAccessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'Buscar...',
  accessibilityLabel = 'Buscar',
  accessibilityHint = 'Escribe para filtrar los resultados en tiempo real',
  clearAccessibilityLabel = 'Limpiar búsqueda',
  style,
  testID,
}: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View
      style={[
        styles.container,
        isFocused && styles.containerFocused,
        style,
      ]}
    >
      <View
        style={styles.leadingIcon}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Ionicons
          name="search-outline"
          size={20}
          color={isFocused ? colors.primary : colors.textMuted}
          accessible={false}
          importantForAccessibility="no"
        />
      </View>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        returnKeyType="search"
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="never"
        accessibilityRole="search"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled: false }}
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityRole="button"
          accessibilityLabel={clearAccessibilityLabel}
          accessibilityHint="Borra el texto ingresado en el buscador"
          accessibilityState={{ disabled: false }}
          style={({ pressed }) => [
            styles.clearButton,
            pressed && styles.clearButtonPressed,
          ]}
        >
          <Ionicons
            name="close-circle"
            size={20}
            color={colors.textMuted}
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
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: spacing.sm,
    paddingRight: spacing.xxs,
  },
  containerFocused: {
    borderColor: colors.primary,
  },
  leadingIcon: {
    width: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.xs,
  },
  input: {
    flex: 1,
    minHeight: layout.minTouchTarget,
    paddingVertical: spacing.xs,
    paddingRight: spacing.xs,
    ...typography.body,
    color: colors.text,
  },
  clearButton: {
    minWidth: layout.minTouchTarget,
    minHeight: layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  clearButtonPressed: {
    backgroundColor: colors.primarySoft,
  },
});
