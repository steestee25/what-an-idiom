import { MD3LightTheme as DefaultTheme, MD3Theme } from 'react-native-paper';

export const COLORS = {
  primary: "#769CDF",
  primaryLighter: "#A1BBE9",
  secondary: "#565F71",
  lighter: "#E4EAF0",
  evenLighter: "#eee",
  cards: "#EDEDF4",
  background: "#F9F9FF",
  surface: "#1A1A1A",
  surfaceLight: "#2A2A2A",
  white: "#FFFFFF",
  myGrey: "#9CA3AF",
  lightBulb: "#EEB648",
  verifiedOut: '#84C69B',
  verified: '#C2E7C6',
  error: '#FF8080'
} as const;

const theme: MD3Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    primaryContainer: '#a1f2db',
    secondary: COLORS.secondary,
    secondaryContainer: COLORS.lighter,
    tertiaryContainer: '#c6e7ff',
    errorContainer: COLORS.error,
    surface: COLORS.background,
    background: COLORS.background,
    elevation: {
      level0: '#fff',
      level1: COLORS.cards, // cards
      level2: COLORS.cards, // bottomNavigation
      level3: '#f0fffd',
      level4: '#e8fffc',
      level5: '#e1fffa',
    },
  },
};

export default theme;
