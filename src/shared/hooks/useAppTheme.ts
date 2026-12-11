import { useMemo } from 'react';
import { brand, type BrandConfig } from '@/brands';
import {
  selectIsDark,
  selectThemeMode,
  useThemeStore,
} from '@/shared/store';
import { getColors, type ColorTokens, type ThemeMode } from '@/shared/theme';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  colors: ColorTokens;
  brand: BrandConfig;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export function useAppTheme(): AppTheme {
  const mode = useThemeStore(selectThemeMode);
  const isDark = useThemeStore(selectIsDark);
  const setMode = useThemeStore(state => state.setMode);
  const toggleMode = useThemeStore(state => state.toggleMode);

  const colors = useMemo(() => getColors(mode), [mode]);

  return {
    mode,
    isDark,
    colors,
    brand,
    setMode,
    toggleMode,
  };
}
