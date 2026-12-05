import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useMedicalStore } from '@/store/useMedicalStore';
import { colors, typography } from '@/theme/tokens';

export default function RootLayout() {
  const hydrate = useMedicalStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.surface,
          },
          headerTintColor: colors.primary,
          headerTitleStyle: {
            color: colors.text,
            fontSize: typography.cardTitle.fontSize,
            fontWeight: typography.cardTitle.fontWeight,
          },
          headerShadowVisible: false,
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="profesional/[id]"
          options={{
            title: 'Detalle del Profesional',
            headerBackTitle: 'Volver',
          }}
        />
      </Stack>
    </SafeAreaProvider>
  );
}
