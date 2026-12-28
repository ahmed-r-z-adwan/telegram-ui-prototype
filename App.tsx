import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppDataProvider, useAppData } from './src/context/AppDataContext';
import { ChatSimulatorProvider } from './src/context/ChatSimulatorContext';
import { AppearanceProvider, useAppearance } from './src/context/AppearanceContext';
import { DialogProvider } from './src/context/DialogContext';
import { ThemeRevealProvider } from './src/context/ThemeRevealContext';
import AppNavigator from './src/navigation/AppNavigator';
import { moved } from './src/utils/stillness';

/** Waits until saved data and appearance settings are loaded. */
function Root() {
  const { loaded: dataLoaded } = useAppData();
  const { loaded: appearanceLoaded, colors } = useAppearance();
  if (!dataLoaded || !appearanceLoaded) {
    return (
      <View style={[styles.loading, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  return (
    <ThemeRevealProvider>
      <ChatSimulatorProvider>
        <DialogProvider>
          <AppNavigator />
        </DialogProvider>
      </ChatSimulatorProvider>
    </ThemeRevealProvider>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex} onTouchStart={() => moved()}>
      <SafeAreaProvider>
        <KeyboardProvider statusBarTranslucent navigationBarTranslucent preserveEdgeToEdge>
          <AppearanceProvider>
            <AppDataProvider>
              <Root />
            </AppDataProvider>
          </AppearanceProvider>
        </KeyboardProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
