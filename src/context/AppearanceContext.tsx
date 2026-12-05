/**
 * Appearance settings (theme, accent colour, message text size) shared by
 * every screen and persisted with AsyncStorage.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import type { AccentKey, AppearanceSettings, ThemeMode } from '../models/types';
import { buildPalette, Palette, TEXT_SIZE_DEFAULT } from '../theme/colors';

const STORAGE_KEY = 'tgdemo:appearance:v1';

export const DEFAULT_APPEARANCE: AppearanceSettings = {
  theme: 'light',
  accent: 'blue',
  textSize: TEXT_SIZE_DEFAULT,
};

interface AppearanceContextValue {
  settings: AppearanceSettings;
  colors: Palette;
  loaded: boolean;
  setTheme: (theme: ThemeMode) => void;
  setAccent: (accent: AccentKey) => void;
  setTextSize: (size: number) => void;
  resetAppearance: () => void;
}

const AppearanceContext = createContext<AppearanceContextValue | null>(null);

export function AppearanceProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppearanceSettings>(DEFAULT_APPEARANCE);
  const [loaded, setLoaded] = useState(false);

  // Load saved preferences once.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setSettings({ ...DEFAULT_APPEARANCE, ...JSON.parse(raw) });
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, []);

  // Save whenever they change (after the initial load).
  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(settings)).catch(() => undefined);
  }, [settings, loaded]);

  const value = useMemo<AppearanceContextValue>(
    () => ({
      settings,
      colors: buildPalette(settings.theme, settings.accent),
      loaded,
      setTheme: (theme) => setSettings((s) => ({ ...s, theme })),
      setAccent: (accent) => setSettings((s) => ({ ...s, accent })),
      setTextSize: (textSize) => setSettings((s) => ({ ...s, textSize })),
      resetAppearance: () => setSettings(DEFAULT_APPEARANCE),
    }),
    [settings, loaded],
  );

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance(): AppearanceContextValue {
  const ctx = useContext(AppearanceContext);
  if (!ctx) throw new Error('useAppearance must be used inside AppearanceProvider');
  return ctx;
}
