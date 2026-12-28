/**
 * The four main screens behind Telegram 13's floating tab bar. The bar is
 * drawn by `layout`, above a blur target that wraps the open tab, so the glass
 * always shows the content that is really underneath it.
 */
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BlurTargetView } from 'expo-blur';
import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

import { GlassTarget, GlassTargetRef } from '../components/Glass';
import MainTabBar from '../components/MainTabBar';
import { TabBarProvider } from '../context/TabBarContext';
import ChatListScreen from '../screens/ChatListScreen';
import ContactsScreen from '../screens/ContactsScreen';
import MyProfileScreen from '../screens/MyProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  const target: GlassTargetRef = useRef(null);
  return (
    <TabBarProvider>
      <Tab.Navigator
        tabBar={() => null}
        backBehavior="firstRoute"
        screenOptions={{ headerShown: false, animation: 'shift' }}
        layout={({ children, state, navigation }) => (
          <View style={styles.flex}>
            <BlurTargetView ref={target} style={styles.flex}>
              {children}
            </BlurTargetView>
            <GlassTarget target={target}>
              <MainTabBar index={state.index} onSelect={(name) => navigation.navigate(name)} />
            </GlassTarget>
          </View>
        )}
      >
        <Tab.Screen name="ChatList" component={ChatListScreen} />
        <Tab.Screen name="Contacts" component={ContactsScreen} />
        <Tab.Screen name="Settings" component={SettingsScreen} />
        <Tab.Screen name="MyProfile" component={MyProfileScreen} />
      </Tab.Navigator>
    </TabBarProvider>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
