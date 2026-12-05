import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppDataProvider, useAppData } from './src/context/AppDataContext';
import { AppearanceProvider, useAppearance } from './src/context/AppearanceContext';
import AppNavigator from './src/navigation/AppNavigator';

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
  return <AppNavigator />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppearanceProvider>
        <AppDataProvider>
          <Root />
        </AppDataProvider>
      </AppearanceProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
