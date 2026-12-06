import type { ComponentProps } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, layout, radius, spacing, typography } from '@/theme/tokens';

import { AppButton } from './AppButton';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

export interface ConfirmModalProps {
  visible: boolean;
  title: string;
  description: string;
  details?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: 'danger' | 'primary';
  icon?: IoniconName;
  isLoading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  testID?: string;
}

export function ConfirmModal({
  visible,
  title,
  description,
  details,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  confirmVariant = 'danger',
  icon,
  isLoading = false,
  onConfirm,
  onCancel,
  testID,
}: ConfirmModalProps) {
  const isDanger = confirmVariant === 'danger';
  const resolvedIcon: IoniconName =
    icon ?? (isDanger ? 'warning-outline' : 'help-circle-outline');
  const iconColor = isDanger ? colors.error : colors.primary;

  const handleRequestClose = () => {
    if (!isLoading) {
      onCancel();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <View style={styles.overlay} accessibilityViewIsModal>
        <Pressable
          style={styles.backdrop}
          onPress={handleRequestClose}
          disabled={isLoading}
          accessibilityRole="button"
          accessibilityLabel="Cerrar ventana de confirmación"
          accessibilityHint="Cancela la acción y cierra el diálogo"
          accessibilityState={{ disabled: isLoading }}
        />

        <View
          testID={testID}
          style={styles.dialog}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <View
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            style={[
              styles.iconCircle,
              isDanger ? styles.iconCircleDanger : styles.iconCirclePrimary,
            ]}
          >
            <Ionicons
              name={resolvedIcon}
              size={26}
              color={iconColor}
              accessible={false}
              importantForAccessibility="no"
            />
          </View>

          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>

          <Text style={styles.description}>{description}</Text>

          {details && (
            <View style={styles.detailsBox}>
              <Text style={styles.detailsText}>{details}</Text>
            </View>
          )}

          <View style={styles.actions}>
            <AppButton
              label={cancelLabel}
              variant="outline"
              onPress={onCancel}
              disabled={isLoading}
              fullWidth
              accessibilityHint="Cierra este diálogo sin aplicar cambios"
            />
            <AppButton
              label={confirmLabel}
              variant={confirmVariant}
              onPress={onConfirm}
              loading={isLoading}
              disabled={isLoading}
              fullWidth
              accessibilityHint="Confirma la acción seleccionada"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingVertical: spacing.xl,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: colors.text,
    opacity: 0.55,
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.xxs,
  },
  iconCircleDanger: {
    backgroundColor: colors.errorSoft,
  },
  iconCirclePrimary: {
    backgroundColor: colors.primarySoft,
  },
  title: {
    ...typography.sectionTitle,
    color: colors.text,
    textAlign: 'center',
  },
  description: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
  detailsBox: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  detailsText: {
    ...typography.bodyMedium,
    color: colors.text,
    textAlign: 'center',
  },
  actions: {
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
});
