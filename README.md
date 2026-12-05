# Telegram UI Prototype (React Native + Expo)

A university course project that recreates **20 screens of Telegram for Android** as an offline, fully navigable React Native app: sign-in, chat list, search, contacts, private and group chats, profiles, shared media, a media viewer, group and channel creation, channel feeds, settings and chat appearance.

> **Academic prototype.** This is not a messaging app and not affiliated with Telegram. There is no server, no real sign-in, no SMS and no network traffic. Every person, message, photo, file and link is fictional. "Telegram" is a trademark of its owners and is used here only to name the interface being studied.

## Visual reference

**Telegram for Android 12.2.0**, default "Blue" day theme and "Dark Blue" night theme. Colours, text sizes, the bubble radius, the default wallpaper colours and the accent options were read from that version's official open-source code (for example: app bar `#527DA3`, outgoing bubble `#EFFFDE`, unread badge `#4ECC5E`, 54 dp avatars in 72 dp rows, 17 dp bubble corners). Sources, the reason for this version and all values are in [docs/VISUAL_REFERENCE.md](docs/VISUAL_REFERENCE.md). No Telegram screenshots were available, so screens were not compared picture by picture. Emulator screenshots of this app are in [docs/screenshots/](docs/screenshots/).

## Technology

| | |
|---|---|
| Framework | React Native 0.88 with Expo SDK 58 (runs in Expo Go) |
| Language | TypeScript (strict) |
| Navigation | React Navigation 7, native stack |
| State | React Context + `useReducer` (app data) and Context + `useState` (appearance) |
| Persistence | `@react-native-async-storage/async-storage` |
| Styling | `StyleSheet`, theme palette in `src/theme/colors.ts` |
| Icons | `@expo/vector-icons` (Ionicons) |
| Tests | Node's built-in test runner (`node --test`), no extra dependency |

## Features

- Simulated sign-in with a country picker, phone validation and the fixed code **12345**.
- Chat list with pinned, unread and muted chats, a side menu, search and a compose button.
- Private and group chats: bubbles, date separators, read ticks, sender names and colours, photo messages and a working composer. Sent messages are saved.
- Profiles with notification switches, shared media (Media, Files, Links) and a swipeable media viewer.
- Create groups (choose members, name) and channels (name, description, demo posts), with reactions.
- Day and Night themes, 6 accent colours and message text size from 12 to 24 pt, applied everywhere and saved.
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
- `src/context/AppDataContext.tsx` keeps it in a `useReducer`. Every change goes through the reducer in `src/context/appReducer.ts`, and the state is saved to AsyncStorage under the key `tgdemo:data:v1`.
- `src/context/AppearanceContext.tsx` saves the theme, accent and text size under `tgdemo:appearance:v1`.
- Screens receive **IDs** through navigation and look entities up in shared state through `src/utils/selectors.ts`. A message sent in one place therefore shows up everywhere: the chat, the chat-list preview and search.

## Architecture

```
App.tsx                 providers + wait for saved data
src/
  navigation/           AppNavigator (sign-in stack vs main stack), route param types
  screens/              the 20 screens, one file each
  components/           reusable UI: MessageBubble, ChatView, ScreenHeader, Avatar,
                        ConversationListItem, ContactListItem, MessageComposer,
                        DateSeparator, SearchInput, SettingsRow, MediaGrid,
                        ChannelPost, PrimaryButton, FloatingActionButton, SideMenu, ...
  context/              AppDataContext + appReducer, AppearanceContext
  hooks/                useConversationNavigation (open the right chat screen)
  data/                 seed data, countries, image registry
  models/types.ts       User, Contact, Conversation, PrivateChat, Group, Channel,
                        Message, ChannelPost, MediaItem, AppearanceSettings ...
  theme/colors.ts       Day/Night palettes, accents, name colours
  utils/                selectors (derived data, search), format, validation
assets/                 avatars/, media/, icons/, wallpapers, app icons
scripts/generate_assets.py   draws all images
tests/logic.test.mjs    unit tests
docs/                   AI_USAGE.md, DEMO_GUIDE.md, FINAL_AUDIT.md, VISUAL_REFERENCE.md,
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

On 2026-12-05 all four passed: 16/16 tests, no TypeScript errors, no ESLint errors, and 20/20 Expo Doctor checks. The independent audit, with PASS / FAIL / UNVERIFIED for every requirement, is in [docs/FINAL_AUDIT.md](docs/FINAL_AUDIT.md).

## Assets

All images were drawn by `scripts/generate_assets.py` for this project: the avatars, photos, chat wallpapers, the paper-plane logo and the app icons. They are original and contain no third-party artwork or photos. Icons come from Ionicons via `@expo/vector-icons` (MIT licence). The logo is an original drawing in the Telegram style, not Telegram's official asset.

## Known limitations

- This is a UI prototype only: no networking, real accounts, notifications, calls, voice messages, stickers, editing, deleting or replying.
- The emoji button inserts 🙂. There is no emoji keyboard, no attachments and no microphone.
- Group and channel photos cannot be changed. New ones get coloured initials.
- New channels start with 1 subscriber and two demo posts. Seeded channels are read-only (MUTE bar), like a subscriber's view.
- "Read" ticks are simulated 1.5 s after sending.
- Colours and sizes come from the Telegram 12.2.0 source code, not from screenshots. Telegram 12.4 and newer use a white app bar by default; this prototype follows 12.2.0.
- Tested on an Android emulator (Pixel 8 Pro, Android 16 image) in Expo Go. iOS and physical phones were not tested.
