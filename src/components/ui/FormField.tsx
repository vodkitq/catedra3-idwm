import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme/tokens';

type FormFieldFocusHandler = NonNullable<TextInputProps['onFocus']>;
type FormFieldBlurHandler = NonNullable<TextInputProps['onBlur']>;

export interface FormFieldProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  required?: boolean;
  error?: string;
  helperText?: string;
  showCharacterCount?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

export function FormField({
  label,
  value,
  onChangeText,
  required = false,
  error,
  helperText,
  showCharacterCount = false,
  multiline = false,
  numberOfLines,
  maxLength,
  editable = true,
  accessibilityLabel,
  accessibilityHint,
  onFocus,
  onBlur,
  containerStyle,
  testID,
  ...rest
}: FormFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const hasError = Boolean(error && error.trim().length > 0);
  const resolvedAccessibilityLabel =
    accessibilityLabel ?? (required ? `${label}, obligatorio` : label);

  const handleFocus: FormFieldFocusHandler = (event) => {
    setIsFocused(true);
    onFocus?.(event);
  };

  const handleBlur: FormFieldBlurHandler = (event) => {
    setIsFocused(false);
    onBlur?.(event);
  };

  return (
    <View style={[styles.container, containerStyle]}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>
          {label}
          {required && <Text style={styles.requiredMark}> *</Text>}
        </Text>
        {showCharacterCount && typeof maxLength === 'number' && (
          <Text
            style={[
              styles.counter,
              value.length > maxLength && styles.counterExceeded,
            ]}
            accessibilityLabel={`${value.length} de ${maxLength} caracteres`}
          >
            {value.length}/{maxLength}
          </Text>
        )}
      </View>

      <TextInput
        {...rest}
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        multiline={multiline}
        numberOfLines={multiline ? (numberOfLines ?? 4) : 1}
        maxLength={maxLength}
        editable={editable}
        placeholderTextColor={colors.textMuted}
        textAlignVertical={multiline ? 'top' : 'center'}
        accessibilityLabel={resolvedAccessibilityLabel}
        accessibilityHint={accessibilityHint ?? helperText}
        accessibilityState={{ disabled: !editable }}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          isFocused && styles.inputFocused,
          hasError && styles.inputError,
          !editable && styles.inputDisabled,
        ]}
      />

      {hasError ? (
        <View
          style={styles.errorRow}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <Ionicons
            name="alert-circle-outline"
            size={16}
            color={colors.error}
            accessible={false}
            importantForAccessibility="no"
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : (
        helperText && <Text style={styles.helperText}>{helperText}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xxs,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    marginBottom: spacing.xxs,
  },
  label: {
    ...typography.label,
    color: colors.text,
    flexShrink: 1,
  },
  requiredMark: {
    color: colors.error,
  },
  counter: {
    ...typography.caption,
    color: colors.textMuted,
  },
  counterExceeded: {
    color: colors.error,
  },
  input: {
    minHeight: 48,
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.text,
  },
  inputMultiline: {
    minHeight: 112,
    paddingTop: spacing.sm,
  },
  inputFocused: {
    borderColor: colors.primary,
  },
  inputError: {
    borderColor: colors.error,
    backgroundColor: colors.errorSoft,
  },
  inputDisabled: {
    backgroundColor: colors.background,
    color: colors.textMuted,
  },
  helperText: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xxs,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xxs,
    marginTop: spacing.xxs,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    flex: 1,
  },
});
