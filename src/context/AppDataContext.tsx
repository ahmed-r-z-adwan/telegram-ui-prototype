/**
 * Shared, persisted application data (contacts, chats, messages, groups,
 * channels...). Screens read `data` and change it only through `dispatch`
 * or the small helper functions below.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import { AppState } from 'react-native';

import { createSeedData } from '../data/seed';
import type { AppData } from '../models/types';
import { AppAction, appReducer } from './appReducer';

const STORAGE_KEY = 'tgdemo:data:v2';
const SAVE_AFTER_MS = 400;

interface AppDataContextValue {
  data: AppData;
  loaded: boolean;
  dispatch: React.Dispatch<AppAction>;
  /** Restores the original demonstration data and signs out. */
  resetDemoData: () => void;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [data, dispatch] = useReducer(appReducer, undefined, () => createSeedData());
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) dispatch({ type: 'HYDRATE', data: JSON.parse(raw) as AppData });
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, []);

  // Saving means turning all data into text, so it waits for a quiet moment and
  // happens at once when the app is left.
  useEffect(() => {
    if (!loaded) return;
    let saved = false;
    const save = () => {
      if (saved) return;
      saved = true;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => undefined);
    };
    // Android stops timers in the background, and a draft is stored on the way out.
    if (AppState.currentState !== 'active') save();
    const timer = setTimeout(save, SAVE_AFTER_MS);
    const sub = AppState.addEventListener('change', (state) => state !== 'active' && save());
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [data, loaded]);

  const resetDemoData = useCallback(() => {
    dispatch({ type: 'HYDRATE', data: createSeedData() });
  }, []);

  const value = useMemo(() => ({ data, loaded, dispatch, resetDemoData }), [data, loaded, resetDemoData]);
  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}

/** Current time in ms. Used inside event handlers (never during render). */
export function timestamp(): number {
  return Date.now();
}

/** Simple unique ID generator for new messages, groups and channels. */
export function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
