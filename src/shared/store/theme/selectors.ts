import type { ThemeStore } from './types';

export const selectThemeMode = (state: ThemeStore) => state.mode;
export const selectIsDark = (state: ThemeStore) => state.mode === 'dark';
