/** Lets a tab screen hide the floating tab bar, e.g. while chats are selected. */
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Keyboard } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const TAB_BAR_HEIGHT = 56;
export const TAB_BAR_MARGIN = 8;

interface TabBarValue {
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
}

const TabBarContext = createContext<TabBarValue | null>(null);

export function TabBarProvider({ children }: { children: React.ReactNode }) {
  const [requested, setHidden] = useState(false);
  const [keyboard, setKeyboard] = useState(false);

  // The bar would otherwise ride up on top of the keyboard.
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboard(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboard(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const value = useMemo(() => ({ hidden: requested || keyboard, setHidden }), [requested, keyboard]);
  return <TabBarContext.Provider value={value}>{children}</TabBarContext.Provider>;
}

export function useTabBar(): TabBarValue {
  const ctx = useContext(TabBarContext);
  if (!ctx) throw new Error('useTabBar must be used inside TabBarProvider');
  return ctx;
}

/** Height covered by the floating bar, so lists can end above it. */
export function useTabBarSpace(): number {
  return useSafeAreaInsets().bottom + TAB_BAR_HEIGHT + TAB_BAR_MARGIN * 2;
}
