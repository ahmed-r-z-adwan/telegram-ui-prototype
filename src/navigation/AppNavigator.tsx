/**
 * One native stack. When signed out only the sign-in screens exist; after
 * a successful verification the main screens replace them, so Android Back
 * from the Chat List leaves the app instead of returning to the code screen.
 */
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import ChannelFeedScreen from '../screens/ChannelFeedScreen';
import ChannelInfoScreen from '../screens/ChannelInfoScreen';
import ChatAppearanceScreen from '../screens/ChatAppearanceScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ContactProfileScreen from '../screens/ContactProfileScreen';
import ContactsScreen from '../screens/ContactsScreen';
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
import SettingsScreen from '../screens/SettingsScreen';
import SharedMediaScreen from '../screens/SharedMediaScreen';
import VerificationScreen from '../screens/VerificationScreen';
import WelcomeScreen from '../screens/WelcomeScreen';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const signedIn = data.session.isSignedIn;

  const base = colors.mode === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.header, text: colors.text },
  };

  // Welcome screen has a white background, so it needs dark status-bar icons.
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={!signedIn && colors.mode === 'light' ? 'dark' : 'light'} />
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
        {signedIn ? (
          <>
            <Stack.Screen name="ChatList" component={ChatListScreen} />
            <Stack.Screen name="Search" component={SearchScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="Contacts" component={ContactsScreen} />
            <Stack.Screen name="NewMessage" component={NewMessageScreen} />
            <Stack.Screen name="PrivateChat" component={PrivateChatScreen} />
            <Stack.Screen name="ContactProfile" component={ContactProfileScreen} />
            <Stack.Screen name="SharedMedia" component={SharedMediaScreen} />
            <Stack.Screen name="MediaViewer" component={MediaViewerScreen} options={{ animation: 'fade' }} />
            <Stack.Screen name="GroupChat" component={GroupChatScreen} />
            <Stack.Screen name="GroupInfo" component={GroupInfoScreen} />
            <Stack.Screen name="SelectMembers" component={SelectMembersScreen} />
            <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} />
            <Stack.Screen name="ChannelFeed" component={ChannelFeedScreen} />
            <Stack.Screen name="ChannelInfo" component={ChannelInfoScreen} />
            <Stack.Screen name="NewChannel" component={NewChannelScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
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
