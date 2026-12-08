import type { ThemeMode } from '../../theme';

export type ThemeState = {
  mode: ThemeMode;
};

export type ThemeActions = {
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

export type ThemeStore = ThemeState & ThemeActions;
