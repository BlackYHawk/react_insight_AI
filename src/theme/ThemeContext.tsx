/**
 * Theme Context Provider
 * 支持主题切换（Light/Dark Mode）
 */

import React, { createContext, useContext, useState, useMemo, ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from './index';

// ============================================
// 🌙 DARK MODE COLORS
// ============================================
const DarkColors = {
  // Primary - 主色调蓝
  primary: {
    main: '#90CAF9',      // Light Blue for dark mode
    light: '#BBDEFB',
    dark: '#42A5F5',
    container: '#1E3A5F', // Dark Primary Container
    onContainer: '#BBDEFB',
  },

  // Secondary
  secondary: {
    main: '#B0BEC5',
    light: '#CFD8DC',
    dark: '#78909C',
    container: '#37474F',
    onContainer: '#CFD8DC',
  },

  // Tertiary
  tertiary: {
    main: '#80CBC4',
    light: '#B2DFDB',
    dark: '#4DB6AC',
    container: '#00695C',
    onContainer: '#B2DFDB',
  },

  // Surface & Background
  surface: {
    default: '#1E1E1E',
    variant: '#2D2D2D',
    elevated: '#383838',
    dim: '#121212',
  },

  background: {
    default: '#121212',
    paper: '#1E1E1E',
  },

  // Status Colors
  status: {
    active: '#90CAF9',
    completed: '#81C784',
    cancelled: '#757575',
    pending: '#FFB74D',
  },

  // Semantic Colors
  success: '#81C784',
  warning: '#FFB74D',
  error: '#EF5350',
  info: '#64B5F6',

  // Text Colors
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0B0',
    disabled: '#616161',
    hint: '#757575',
    inverse: '#000000',
  },

  // Border & Divider
  border: {
    default: '#424242',
    light: '#2D2D2D',
    focus: '#90CAF9',
  },

  // Overlay
  overlay: {
    light: 'rgba(255, 255, 255, 0.1)',
    dark: 'rgba(0, 0, 0, 0.7)',
  },
} as const;

// ============================================
// Theme Types
// ============================================
export type ColorScheme = 'light' | 'dark' | 'system';

export interface ThemeContextType {
  colors: typeof Colors | typeof DarkColors;
  typography: typeof Typography;
  spacing: typeof Spacing;
  borderRadius: typeof BorderRadius;
  elevation: typeof Elevation;
  isDark: boolean;
  colorScheme: ColorScheme;
  setColorScheme: (scheme: ColorScheme) => void;
}

// ============================================
// Context
// ============================================
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// ============================================
// Provider
// ============================================
interface ThemeProviderProps {
  children: ReactNode;
  initialScheme?: ColorScheme;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialScheme = 'system',
}) => {
  const systemColorScheme = useColorScheme();
  const [colorScheme, setColorScheme] = useState<ColorScheme>(initialScheme);

  const value = useMemo(() => {
    let isDark: boolean;

    if (colorScheme === 'system') {
      isDark = systemColorScheme === 'dark';
    } else {
      isDark = colorScheme === 'dark';
    }

    return {
      colors: isDark ? DarkColors : Colors,
      typography: Typography,
      spacing: Spacing,
      borderRadius: BorderRadius,
      elevation: Elevation,
      isDark,
      colorScheme,
      setColorScheme,
    };
  }, [colorScheme, systemColorScheme]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// ============================================
// Hook
// ============================================
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

// ============================================
// Export dark colors for direct use
// ============================================
export { DarkColors };
