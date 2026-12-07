import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, layout, spacing, typography } from '@/theme/tokens';

function resolveTabIconColor(color: unknown, focused: boolean): string {
  if (typeof color === 'string') {
    return color;
  }
  return focused ? colors.primary : colors.textMuted;
}

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, spacing.xs);

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: layout.tabBarHeight + insets.bottom,
          paddingTop: spacing.xs,
          paddingBottom: bottomPadding,
        },
        tabBarItemStyle: {
          minHeight: layout.minTouchTarget,
        },
        tabBarLabelStyle: {
          fontSize: typography.caption.fontSize,
          lineHeight: typography.caption.lineHeight,
          fontWeight: typography.caption.fontWeight,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarAccessibilityLabel: 'Pestaña Inicio',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={size}
              color={resolveTabIconColor(color, focused)}
              accessible={false}
              importantForAccessibility="no"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="especialidades"
        options={{
          title: 'Especialidades',
          tabBarAccessibilityLabel: 'Pestaña Especialidades y Profesionales',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'grid' : 'grid-outline'}
              size={size}
              color={resolveTabIconColor(color, focused)}
              accessible={false}
              importantForAccessibility="no"
            />
          ),
        }}
      />
      <Tabs.Screen
        name="mis-horas"
        options={{
          title: 'Mis Horas',
          tabBarAccessibilityLabel: 'Pestaña Mis Horas',
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? 'calendar' : 'calendar-outline'}
              size={size}
              color={resolveTabIconColor(color, focused)}
              accessible={false}
              importantForAccessibility="no"
            />
          ),
        }}
      />
    </Tabs>
  );
}
