export const colors = {
  primary: '#1B4965',
  primaryDark: '#123347',
  primarySoft: '#EBF3F8',
  secondary: '#7A4F2B',
  secondarySoft: '#F4EDE6',
  background: '#FAF8F5',
  surface: '#FFFFFF',
  border: '#E4DDD5',
  borderStrong: '#C9BEB2',
  text: '#1C252C',
  textMuted: '#52606D',
  textOnPrimary: '#FFFFFF',
  success: '#1E6B52',
  successSoft: '#E8F5F0',
  warning: '#8A5A00',
  warningSoft: '#FDF4E3',
  error: '#B42318',
  errorSoft: '#FEECEB',
} as const;

export const spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const typography = {
  display: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  cardTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500',
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
} as const;

export const layout = {
  screenPaddingHorizontal: 20,
  screenPaddingVertical: 16,
  sectionGap: 24,
  cardGap: 14,
  minTouchTarget: 44,
  tabBarHeight: 68,
  maxContentWidth: 680,
} as const;

export const tokens = {
  colors,
  spacing,
  radius,
  typography,
  layout,
} as const;

export type ThemeTokens = typeof tokens;
