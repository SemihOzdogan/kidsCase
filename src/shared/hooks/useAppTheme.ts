import { useMemo } from 'react';
import { getActiveBrandSlug } from '@/shared/brand';
import {
  selectIsDark,
  selectThemeMode,
  useThemeStore,
} from '@/shared/store';
import { getColors, type ColorTokens, type ThemeMode } from '@/shared/theme';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  brandSlug: string;
  colors: ColorTokens;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export function useAppTheme(): AppTheme {
  const mode = useThemeStore(selectThemeMode);
  const isDark = useThemeStore(selectIsDark);
  const setMode = useThemeStore(state => state.setMode);
  const toggleMode = useThemeStore(state => state.toggleMode);
  const brandSlug = getActiveBrandSlug();

  const colors = useMemo(() => getColors(mode), [mode, brandSlug]);

  return {
    mode,
    isDark,
    brandSlug,
    colors,
    setMode,
    toggleMode,
  };
}
