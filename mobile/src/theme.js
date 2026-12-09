export const LIGHT_THEME = {
  isDark: false,
  bgApp: '#f8fafc',
  bgCard: '#ffffff',
  bgInput: '#f1f5f9',
  bgSoftGreen: '#ecfdf5',
  borderCard: '#e2e8f0',
  borderGreen: '#a7f3d0',
  textMain: '#0f172a',
  textSub: '#475569',
  textMuted: '#64748b',
  primary: '#059669',
  primaryDark: '#065f46',
  primaryDeep: '#064e3b',
  primaryLight: '#d1fae5',
  healthy: '#10b981',
  healthyBg: '#ecfdf5',
  healthyBorder: '#a7f3d0',
  warning: '#f59e0b',
  warningBg: '#fffbeb',
  warningBorder: '#fde68a',
  critical: '#ef4444',
  criticalBg: '#fef2f2',
  criticalBorder: '#fecaca',
  tabBarBg: '#ffffff',
};

export const DARK_THEME = {
  isDark: true,
  bgApp: '#090e11',
  bgCard: '#111822',
  bgInput: '#1b2430',
  bgSoftGreen: '#0b2920',
  borderCard: '#334155',
  borderGreen: '#065f46',
  textMain: '#f8fafc',
  textSub: '#cbd5e1',
  textMuted: '#94a3b8',
  primary: '#10b981',
  primaryDark: '#34d399',
  primaryDeep: '#a7f3d0',
  primaryLight: '#064e3b',
  healthy: '#10b981',
  healthyBg: '#062c22',
  healthyBorder: '#047857',
  warning: '#f59e0b',
  warningBg: '#2e2105',
  warningBorder: '#92400e',
  critical: '#f87171',
  criticalBg: '#2c0b0e',
  criticalBorder: '#991b1b',
  tabBarBg: '#0f1720',
};

/**
 * Centered layout width presets so cards and content columns maintain
 * comfortable margins and never stretch edge-to-edge on wider screens.
 */
export const CONTAINER_WIDTH = {
  narrow: {
    width: '90%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  standard: {
    width: '90%',
    maxWidth: 460,
    alignSelf: 'center',
  },
  wide: {
    width: '92%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  header: {
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
  },
};
