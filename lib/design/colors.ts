export const colors = {
  primary: '#3B5BFF',
  primaryDeep: '#1E2A78',
  accent: '#6D4CFF',
  secondary: '#0F172A',
  success: '#059669',
  warning: '#D97706',
  error: '#DC2626',
  neutral: {
    0: '#FFFFFF',
    50: '#F8FAFC',
    100: '#F1F5F9',
    200: '#E2E8F0',
    300: '#CBD5E1',
    400: '#94A3B8',
    500: '#64748B',
    600: '#475569',
    700: '#334155',
    800: '#1E293B',
    900: '#0F172A',
  },
} as const;

export type ColorTokens = typeof colors;
