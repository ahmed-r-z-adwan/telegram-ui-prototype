# Telegram UI Prototype (React Native + Expo)

A university course project that recreates **20 screens of Telegram for Android** as an offline, fully navigable React Native app: sign-in, chat list, search, contacts, private and group chats, profiles, shared media, a media viewer, group and channel creation, channel feeds, settings and chat appearance.

> **Academic prototype.** This is not a messaging app and not affiliated with Telegram. There is no server, no real sign-in, no SMS and no network traffic. Every person, message, photo, file and link is fictional. "Telegram" is a trademark of its owners and is used here only to name the interface being studied.

**Video walkthrough:** https://youtu.be/i2TLq-gS--U

**AI prompts and how AI was used:** [docs/PROMPTS.md](docs/PROMPTS.md) and [docs/AI_USAGE.md](docs/AI_USAGE.md)

## Visual reference

**Telegram for Android 13.4.6**, default day theme and "Dark Blue" night theme: floating glass bars, a bottom tab bar, rounded cards and gradient bubbles. Colours and sizes were read from that version's official open-source code and compared with the app on a phone. Sources, the reason for this version and all values are in [docs/VISUAL_REFERENCE.md](docs/VISUAL_REFERENCE.md).

| Chat list | Private chat | Violet accent | Profile | Night |
|---|---|---|---|---|
| ![Chat list](docs/screenshots/04-chat-list.png) | ![Private chat](docs/screenshots/08-private-chat.png) | ![Gradient bubbles](docs/screenshots/08c-private-chat-violet.png) | ![Contact photo](docs/screenshots/09b-contact-photo.png) | ![Night theme](docs/screenshots/04d-chat-list-night.png) |

All pictures are emulator screenshots of this app. The rest are in [docs/screenshots/](docs/screenshots/).

## Technology

| | |
|---|---|
| Framework | React Native 0.88 with Expo SDK 58 (runs in Expo Go) |
| Language | TypeScript (strict) |
| Navigation | React Navigation 7: a stack with Telegram's own transition, and bottom tabs for the four main screens |
| State | React Context + `useReducer` (app data) and Context + `useState` (appearance) |
| Persistence | `@react-native-async-storage/async-storage` |
| Styling | `StyleSheet`, theme palette in `src/theme/colors.ts` |
| Animation and gestures | Reanimated 4, Gesture Handler 3 (all included in Expo Go) |
| Keyboard | `react-native-keyboard-controller` (included in Expo Go) |
| Glass and gradients | `expo-blur`, `expo-linear-gradient` (included in Expo Go) |
| Icons | `@expo/vector-icons` (Ionicons and Material Community Icons) |
| Tests | Node's built-in test runner (`node --test`), no extra dependency |

## Features

- Simulated sign-in with a country picker, phone validation and the fixed code **12345**.
- Chat list with pinned, unread and muted chats, drafts, swipeable folders (All, Personal, Groups, Channels), search, a menu and a compose button. Long-press a chat to pin, mute, mark or delete one or several.
- A floating glass tab bar: Chats, Contacts, Settings and My Profile. Tap a tab or drag the marker.
- Private and group chats: bubbles with tails, date separators, read ticks, sender names and colours, a pinned message, and a composer with an emoji keyboard, photos and simulated voice messages. Sent messages are saved.
- Message actions: swipe left to reply, tap for the menu (react, reply, copy, forward, pin, edit, delete), double-tap for a heart.
- **Simulated replies:** contacts show "typing" and answer. They can be switched off in Settings → Simulated Replies.
- Profiles whose photo shrinks into the camera hole while scrolling and opens to full width with a tap, with action buttons (message, mute, media) and shared media (Media, Files, Links).
- A media viewer that grows out of the tapped photo, with paging, pinch and double-tap zoom, and drag to close.
- Create groups (choose members, name) and channels (name, description, demo posts), with reactions. Channel posts can be shared to a chat.
- Day and Night themes, 6 accent colours (five with gradient bubbles) and message text size from 12 to 24 pt, applied everywhere and saved. Changing the theme uses Telegram's circular animation.
- Reset Demo Data and Log Out, so the full sign-in flow can always be shown again.

## The 20 screens

| # | Screen | # | Screen |
|---|---|---|---|
| 01 | Welcome | 11 | Media Viewer |
| 02 | Phone Number | 12 | Group Chat |
| 03 | Verification Code | 13 | Group Information |
| 04 | Chat List | 14 | New Group: Select Members |
| 05 | Global Search | 15 | New Group: Group Details |
| 06 | Contacts | 16 | Channel Feed |
| 07 | New Message | 17 | Channel Information |
| 08 | Private Chat | 18 | New Channel |
| 09 | Contact Profile | 19 | Settings |
| 10 | Shared Media | 20 | Chat Appearance |

My Profile, the fourth tab, is an extra screen.

Each screen's file and its checked requirements are listed in [REQUIREMENTS.md](REQUIREMENTS.md).

## Requirements

- **Node.js 22.18 or newer** (developed with Node 25.2). The tests use Node's built-in TypeScript support.
- npm (comes with Node).
- One of the following:
  - an Android phone with **Expo Go** for SDK 58 from Google Play, on the same Wi-Fi as the computer, or
  - the **Android Studio emulator** (an AVD such as Pixel 8 Pro). Expo installs Expo Go on it automatically.
- Optional: Python 3 with Pillow, only to regenerate the images.

## Install and run

```powershell
cd TelegramCourseProject
```

```powershell
npm install
```

```powershell
npx expo start
```

Then:

- **Emulator:** start the AVD from Android Studio's Device Manager, then press `a` in the Expo terminal. You can also run `npm run android`.
- **Phone:** open Expo Go and scan the QR code shown in the terminal.

The app works offline after this. Only `npm install` and the first Expo Go download need the internet.

> Smoothest demo: `npx expo start --no-dev --minify` runs the app without the development checks. Expo Go stores this optimized version and may keep showing it after a code change; clear Expo Go's storage (Android Settings → Apps → Expo Go → Storage) to load the new one.

> Tip for the video: Expo Go shows a floating gear ("Tools button") over the app. Open the Expo menu and switch **Tools button** off to hide it.

## Demo data

| | |
|---|---|
| Verification code | `12345` (any other code shows an error) |
| Example phone number | Country **United States (+1)**, number `2025550123` (a fictional 555 number) |
| Signed-in user | Alex Morgan, @alex_morgan_demo (fictional) |
| Good search words | `coffee`, `library`, `emma`, `physics` (after you create that group) |

## Resetting the app

- **In the app:** Settings → **Reset Demo Data** → Reset. This restores every chat, message, group, channel, reaction and appearance setting, and returns to the Welcome screen.
- **Sign out only:** Settings → **Log Out** keeps your local chats.
- **From the system:** Android Settings → Apps → Expo Go → Storage → Clear data.

## Local data and persistence

- `src/data/seed.ts` builds the starting dataset (`createSeedData()`).
- `src/context/AppDataContext.tsx` keeps it in a `useReducer`. Every change goes through the reducer in `src/context/appReducer.ts`, and the state is saved to AsyncStorage under the key `tgdemo:data:v2`.
- `src/context/AppearanceContext.tsx` saves the theme, accent and text size under `tgdemo:appearance:v1`.
- Screens receive **IDs** through navigation and look entities up in shared state through `src/utils/selectors.ts`. A message sent in one place therefore shows up everywhere: the chat, the chat-list preview and search.

## Architecture

```
App.tsx                 providers + wait for saved data
src/
  navigation/           AppNavigator (sign-in stack vs main stack), MainTabs,
                        newestTapRouter, LateTap, screenTransition, route param types
  screens/              the 20 screens and My Profile, one file each
  components/           reusable UI: MessageBubble, ChatView, ScreenHeader, Avatar,
                        ConversationListItem, ContactListItem, MessageComposer,
                        DateSeparator, SearchInput, SettingsRow, MediaGrid,
                        ChannelPost, PrimaryButton, FloatingActionButton,
                        Glass (blurred bars), ChatFrame, MainTabBar, BubbleFill,
                        TabPager, PopupMenu, BottomSheet, SwipeToReply, EmojiPanel,
                        ProfileHeader (collapsing), ZoomableImage, NumberPad, ...
  context/              AppDataContext + appReducer, AppearanceContext,
                        ChatSimulatorContext (typing and answers), TabBarContext,
                        ThemeRevealContext (theme animation), DialogContext
  hooks/                useConversationNavigation, useChatMenu, useGlassScroll,
                        useCancelOnLeave
  data/                 seed data, countries, image registry
  models/types.ts       User, Contact, Conversation, PrivateChat, Group, Channel,
                        Message, ChannelPost, MediaItem, AppearanceSettings ...
  theme/colors.ts       Day/Night palettes, accents, name colours
  utils/                selectors (derived data, search), format, validation,
                        emoji, voice, replies, measure, haptics, stillness
assets/                 avatars/, media/, icons/, wallpapers, app icons
scripts/import_photos.py     cuts the picture sheets into avatars, photos and wallpapers
scripts/generate_assets.py   draws group/channel avatars, logo and app icons
tests/logic.test.mjs    unit tests
docs/                   AI_USAGE.md, PROMPTS.md, DEMO_GUIDE.md, FINAL_AUDIT.md, VISUAL_REFERENCE.md,
                        ai-evidence/, screenshots/
ASSIGNMENT.md           the instructor's original assignment
```

## Quality checks

```powershell
npm test
```

```powershell
npm run typecheck
```

```powershell
npm run lint
```

```powershell
npx expo-doctor
```

On 2026-12-28 all four passed: 33/33 tests, no TypeScript errors, no ESLint errors, and 20/20 Expo Doctor checks. The independent audit, with PASS / FAIL / UNVERIFIED for every requirement, is in [docs/FINAL_AUDIT.md](docs/FINAL_AUDIT.md).

## Assets

The nine portraits, the ten shared photos and the line art of the chat wallpaper come from three picture sheets supplied by the student (`scripts/photo-sheets/`). `scripts/import_photos.py` cuts them, enlarges them and builds the day and night wallpapers on Telegram's default gradient colours. The group and channel avatars, the paper-plane logo and the app icons are drawn by `scripts/generate_assets.py`. Icons come from Ionicons (MIT) and Material Community Icons (Apache 2.0) via `@expo/vector-icons`. The logo is an original drawing in the Telegram style, not Telegram's official asset.

## Known limitations

- This is a UI prototype only: no networking, real accounts, notifications, calls or stickers.
- Voice messages are simulated: holding the microphone measures the time and draws a waveform. No sound is recorded or played, and no permission is requested.
- The attachment sheet offers the ten bundled pictures, not the phone's gallery.
- Answers come from a small fixed list (`src/utils/replies.ts`), not from an AI.
- Group and channel photos cannot be changed. New ones get coloured initials.
- New channels start with 1 subscriber and two demo posts. Seeded channels are read-only (Mute button), like a subscriber's view.
- "Read" ticks are simulated about one second after sending.
- The remaining differences from Telegram 13.4.6 are listed at the end of `docs/VISUAL_REFERENCE.md`.
- Tested in Expo Go on an Android emulator (Pixel 8 Pro, Android 16 image), also at 360 dp width with the system font at 130%, and on a Samsung Galaxy A53 (Android 16). iOS was not tested.
