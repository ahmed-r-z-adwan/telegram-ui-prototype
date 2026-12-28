/**
 * One stack. When signed out only the sign-in screens exist; after
 * a successful verification the main screens replace them, so Android Back
 * from the Chat List leaves the app instead of returning to the code screen.
 * "Main" holds the four tabs (MainTabs.tsx); chats and details open above it.
 */
import { DarkTheme, DefaultTheme, NavigationContainer, useNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { AppState } from 'react-native';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useCancelOnLeave } from '../hooks/useCancelOnLeave';
import ChannelFeedScreen from '../screens/ChannelFeedScreen';
import ChannelInfoScreen from '../screens/ChannelInfoScreen';
import ChatAppearanceScreen from '../screens/ChatAppearanceScreen';
import ContactProfileScreen from '../screens/ContactProfileScreen';
import GroupChatScreen from '../screens/GroupChatScreen';
import GroupDetailsScreen from '../screens/GroupDetailsScreen';
import GroupInfoScreen from '../screens/GroupInfoScreen';
import MediaViewerScreen from '../screens/MediaViewerScreen';
import NewChannelScreen from '../screens/NewChannelScreen';
import NewMessageScreen from '../screens/NewMessageScreen';
import PhoneNumberScreen from '../screens/PhoneNumberScreen';
import PrivateChatScreen from '../screens/PrivateChatScreen';
import SearchScreen from '../screens/SearchScreen';
import SelectMembersScreen from '../screens/SelectMembersScreen';
import SharedMediaScreen from '../screens/SharedMediaScreen';
import VerificationScreen from '../screens/VerificationScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import { moved } from '../utils/stillness';
import { OpeningChat } from './LateTap';
import MainTabs from './MainTabs';
import { newestTapRouter } from './newestTapRouter';
import { SCREEN_CHANGE_MS, screenTransition } from './screenTransition';
import type { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();
const newestTapWins = newestTapRouter(() => AppState.currentState === 'background');

export default function AppNavigator() {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const signedIn = data.session.isSignedIn;
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const cancelOnLeave = useCancelOnLeave(navigationRef);

  const base = colors.mode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.header, text: colors.text },
  };

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={navTheme}
      onStateChange={(state) => {
        moved(SCREEN_CHANGE_MS); // the glass blurs again when the new screen stands still
        cancelOnLeave(state);
      }}
    >
      {/* The bars are glass now, so the icons follow the theme. */}
      <StatusBar style={colors.mode === 'dark' ? 'light' : 'dark'} />
      <Stack.Navigator UNSTABLE_router={newestTapWins} screenOptions={{ headerShown: false, ...screenTransition }}>
        {signedIn ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="Search" component={SearchScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="NewMessage" component={NewMessageScreen} />
            <Stack.Group screenLayout={({ navigation, children }) => <OpeningChat getState={navigation.getState}>{children}</OpeningChat>}>
              <Stack.Screen name="PrivateChat" component={PrivateChatScreen} />
              <Stack.Screen name="GroupChat" component={GroupChatScreen} />
              <Stack.Screen name="ChannelFeed" component={ChannelFeedScreen} />
            </Stack.Group>
            <Stack.Screen name="ContactProfile" component={ContactProfileScreen} />
            <Stack.Screen name="SharedMedia" component={SharedMediaScreen} />
            <Stack.Screen name="MediaViewer" component={MediaViewerScreen} options={{ presentation: 'transparentModal', animation: 'none' }} />
            <Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
            <Stack.Screen name="SelectMembers" component={SelectMembersScreen} />
            <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
            <Stack.Screen name="ChannelInfo" component={ChannelInfoScreen} />
            <Stack.Screen name="NewChannel" component={NewChannelScreen} />
            <Stack.Screen name="ChatAppearance" component={ChatAppearanceScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="PhoneNumber" component={PhoneNumberScreen} />
            <Stack.Screen name="Verification" component={VerificationScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
