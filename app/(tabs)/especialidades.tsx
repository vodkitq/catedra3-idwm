import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ListRenderItemInfo,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProfessionalCard } from '@/components/medical/ProfessionalCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { FeedbackBanner } from '@/components/ui/FeedbackBanner';
import { SearchInput } from '@/components/ui/SearchInput';
import { SpecialtyChip } from '@/components/ui/SpecialtyChip';
import { CLINIC_INFO } from '@/constants/clinic';
import { filterProfessionals } from '@/lib/schedule';
import { useMedicalStore } from '@/store/useMedicalStore';
import { colors, layout, radius, spacing, typography } from '@/theme/tokens';
import type { Professional, Specialty } from '@/types/medical';

const ALL_SPECIALTIES_ID = 'todas';

function resolveSpecialtySelection(
  paramValue: string | undefined,
  specialties: readonly Specialty[],
): string {
  if (!paramValue) {
    return ALL_SPECIALTIES_ID;
  }

  const normalized = paramValue.trim();
  if (
    normalized.length === 0 ||
    normalized === ALL_SPECIALTIES_ID ||
    normalized === 'all'
  ) {
    return ALL_SPECIALTIES_ID;
  }

  const matchesSpecialty = specialties.some((item) => item.id === normalized);
  return matchesSpecialty ? normalized : ALL_SPECIALTIES_ID;
}

function CardSeparator() {
  return <View style={styles.separator} />;
}

export default function EspecialidadesScreen() {
  const params = useLocalSearchParams<{ specialtyId?: string | string[] }>();
  const rawSpecialtyParam = Array.isArray(params.specialtyId)
    ? params.specialtyId[0]
    : params.specialtyId;

  const specialties = useMedicalStore((state) => state.specialties);
  const professionals = useMedicalStore((state) => state.professionals);
  const appointments = useMedicalStore((state) => state.appointments);
  const isHydrated = useMedicalStore((state) => state.isHydrated);
  const isLoading = useMedicalStore((state) => state.isLoading);
  const error = useMedicalStore((state) => state.error);
  const clearError = useMedicalStore((state) => state.clearError);

  const [selectedSpecialtyId, setSelectedSpecialtyId] = useState<string>(() =>
    resolveSpecialtySelection(rawSpecialtyParam, specialties),
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (rawSpecialtyParam !== undefined) {
      setSelectedSpecialtyId(
        resolveSpecialtySelection(rawSpecialtyParam, specialties),
      );
    }
  }, [rawSpecialtyParam, specialties]);

  const filteredProfessionals = useMemo(
    () => filterProfessionals(professionals, selectedSpecialtyId, searchQuery),
    [professionals, selectedSpecialtyId, searchQuery],
  );

  const hasActiveFilters =
    selectedSpecialtyId !== ALL_SPECIALTIES_ID ||
    searchQuery.trim().length > 0;

  const selectedSpecialty = useMemo(
    () => specialties.find((item) => item.id === selectedSpecialtyId) ?? null,
    [specialties, selectedSpecialtyId],
  );

  const handleResetFilters = useCallback(() => {
    setSelectedSpecialtyId(ALL_SPECIALTIES_ID);
    setSearchQuery('');
  }, []);

  const renderProfessionalItem = useCallback(
    ({ item }: ListRenderItemInfo<Professional>) => (
      <ProfessionalCard professional={item} appointments={appointments} />
    ),
    [appointments],
  );

  const keyExtractor = useCallback((item: Professional) => item.id, []);

  const totalLabel =
    professionals.length === 1 ? 'profesional' : 'profesionales';
  const resultsSummary = `Mostrando ${filteredProfessionals.length} de ${professionals.length} ${totalLabel}`;

  const listHeader = (
    <View style={styles.headerContainer}>
      <View style={styles.titleBlock}>
        <Text style={styles.eyebrow}>{CLINIC_INFO.name}</Text>
        <Text style={styles.title} accessibilityRole="header">
          Especialidades y Profesionales
        </Text>
        <Text style={styles.subtitle}>
          Filtra por área clínica o busca por nombre para agendar tu consulta.
        </Text>
      </View>

      {error && (
        <FeedbackBanner
          variant="error"
          title="Aviso de sincronización"
          message={error}
          onDismiss={clearError}
          dismissAccessibilityLabel="Cerrar aviso de error"
        />
      )}

      <SearchInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Buscar profesional por nombre"
        accessibilityLabel="Buscar profesional por nombre"
        accessibilityHint="Filtra el listado de profesionales en tiempo real"
        clearAccessibilityLabel="Limpiar búsqueda de profesionales"
      />

      <View style={styles.chipsSection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsContent}
          keyboardShouldPersistTaps="handled"
        >
          <SpecialtyChip
            label="Todas"
            icon="apps-outline"
            selected={selectedSpecialtyId === ALL_SPECIALTIES_ID}
            onPress={() => setSelectedSpecialtyId(ALL_SPECIALTIES_ID)}
            accessibilityLabel="Todas las especialidades"
            accessibilityHint="Muestra profesionales de todas las especialidades"
          />
          {specialties.map((specialty) => (
            <SpecialtyChip
              key={specialty.id}
              label={specialty.name}
              icon={specialty.icon}
              selected={selectedSpecialtyId === specialty.id}
              onPress={() => setSelectedSpecialtyId(specialty.id)}
              accessibilityLabel={`Especialidad ${specialty.name}`}
              accessibilityHint={`Filtra profesionales de ${specialty.name}`}
            />
          ))}
        </ScrollView>

        {selectedSpecialty && (
          <Text style={styles.specialtyDescription}>
            {selectedSpecialty.shortDescription}
          </Text>
        )}
      </View>

      <View style={styles.resultsBar}>
        <Text style={styles.resultsCount} accessibilityLiveRegion="polite">
          {resultsSummary}
        </Text>
        {hasActiveFilters && (
          <Pressable
            onPress={handleResetFilters}
            accessibilityRole="button"
            accessibilityLabel="Limpiar filtros activos"
            accessibilityHint="Restablece la especialidad y el texto de búsqueda"
            accessibilityState={{ disabled: false }}
            style={({ pressed }) => [
              styles.clearFiltersButton,
              pressed && styles.clearFiltersButtonPressed,
            ]}
          >
            <Text style={styles.clearFiltersText}>Limpiar filtros</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  if (!isHydrated || isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View
          style={styles.loadingContainer}
          accessibilityLiveRegion="polite"
          accessibilityState={{ busy: true }}
        >
          <ActivityIndicator
            size="large"
            color={colors.primary}
            accessible={false}
            importantForAccessibility="no"
          />
          <Text style={styles.loadingText}>
            Cargando especialidades y profesionales...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <FlatList
        data={filteredProfessionals}
        renderItem={renderProfessionalItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No encontramos profesionales"
            message="No hay coincidencias con los filtros actuales. Prueba otra especialidad o limpia la búsqueda."
            actionLabel="Restablecer filtros"
            onActionPress={handleResetFilters}
            actionAccessibilityHint="Muestra nuevamente todos los profesionales disponibles"
          />
        }
        ItemSeparatorComponent={CardSeparator}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    paddingTop: layout.screenPaddingVertical,
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  headerContainer: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  eyebrow: {
    ...typography.label,
    color: colors.secondary,
    textTransform: 'uppercase',
  },
  title: {
    ...typography.title,
    color: colors.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  chipsSection: {
    gap: spacing.xs,
  },
  chipsContent: {
    gap: spacing.xs,
    paddingVertical: spacing.xxs,
  },
  specialtyDescription: {
    ...typography.caption,
    color: colors.textMuted,
  },
  resultsBar: {
    minHeight: layout.minTouchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  resultsCount: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
  },
  clearFiltersButton: {
    minHeight: layout.minTouchTarget,
    minWidth: layout.minTouchTarget,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearFiltersButtonPressed: {
    backgroundColor: colors.primarySoft,
  },
  clearFiltersText: {
    ...typography.label,
    color: colors.primary,
  },
  separator: {
    height: layout.cardGap,
  },
  loadingContainer: {
    flex: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingHorizontal,
    gap: spacing.md,
  },
  loadingText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
