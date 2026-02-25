const gold = '#C9A227';
const goldLight = '#E8D48B';
const dark = '#1a1a2e';
const darkSurface = '#16213e';
const white = '#FFFFFF';
const gray100 = '#F8FAFC';
const gray200 = '#E2E8F0';
const gray400 = '#94A3B8';
const gray500 = '#64748B';
const gray900 = '#0F172A';

export default {
  light: {
    text: gray900,
    textSecondary: gray500,
    background: gray100,
    surface: white,
    tint: gold,
    tabIconDefault: gray400,
    tabIconSelected: gold,
    border: gray200,
    inputBg: white,
  },
  dark: {
    text: white,
    textSecondary: gray400,
    background: dark,
    surface: darkSurface,
    tint: gold,
    tabIconDefault: gray500,
    tabIconSelected: gold,
    border: '#2a2a4a',
    inputBg: darkSurface,
  },
  brand: {
    gold,
    goldLight,
    green: '#22C55E',
    red: '#EF4444',
    yellow: '#F59E0B',
    blue: '#3B82F6',
  },
};
