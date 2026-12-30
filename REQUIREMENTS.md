# Requirements Checklist

The instructor's assignment is in [ASSIGNMENT.md](ASSIGNMENT.md) and is the authoritative source. This list was first written from the master prompt ([docs/ai-evidence/master-prompt.md](docs/ai-evidence/master-prompt.md)). The final, assignment-based assessment is in [docs/FINAL_AUDIT.md](docs/FINAL_AUDIT.md).

**Verification key**

- **E** = exercised by hand on the Android emulator (Pixel 8 Pro, Expo Go), with a screenshot in `docs/screenshots/`.
- **T** = covered by an automated test (`npm test`).
- **S** = checked by reading the source only.

## Screens

| # | Screen | File | Key requirements | Verified |
|---|---|---|---|---|
| 01 | Welcome | `src/screens/WelcomeScreen.tsx` | Logo, intro text, Start Messaging opens Phone Number | E |
| 02 | Phone Number | `PhoneNumberScreen.tsx` | Country picker, dialing code updates, number field, Continue, validation (too short / too long / empty), full number passed on | E, T |
| 03 | Verification Code | `VerificationScreen.tsx` | Shows the number, 5 code boxes, "Wrong number? Edit" goes back, 12345 accepted, wrong code shows an error and shake, no SMS | E, T |
| 04 | Chat List | `ChatListScreen.tsx` | Private, group and channel rows; avatar, name, preview, time; pinned, unread, muted; search, contacts and settings (tab bar); compose FAB; preview updates after sending | E, T |
| 05 | Global Search | `SearchScreen.tsx` | Filters while typing; Chats and Messages sections; uses current state; opens the conversation; empty state | E, T |
| 06 | Contacts | `ContactsScreen.tsx` | Alphabetical A–Z sections, avatars, status, scrolls, opens the correct private chat | E |
| 07 | New Message | `NewMessageScreen.tsx` | Opened from the FAB; New Group, New Channel, contact list → chat | E |
| 08 | Private Chat | `PrivateChatScreen.tsx` + `ChatView.tsx` | Header name + avatar; bubbles; times; ✓ / ✓✓; composer; empty text blocked; sent messages persist; list scrolls; header → profile; keyboard does not cover the composer | E, T |
| 09 | Contact Profile | `ContactProfileScreen.tsx` | Photo, name, status, phone, username, Mute button, Message returns to the same chat, Shared Media | E |
| 10 | Shared Media | `SharedMediaScreen.tsx` | Media / Files / Links tabs from the selected conversation; thumbnail → viewer; works for private and group chats | E (private and group) |
| 11 | Media Viewer | `MediaViewerScreen.tsx` | Full-size image, sender, date, caption, swipe or thumbnails, "n of m", back to gallery, metadata updates; zoom and drag to close | E |
| 12 | Group Chat | `GroupChatScreen.tsx` + `ChatView.tsx` | Name + avatar, several senders, coloured names, avatars, date separator, composer, header → info, existing and new groups | E |
| 13 | Group Information | `GroupInfoScreen.tsx` | Photo, name, description, member count, member list, owner/admin labels, Shared Media, works for new groups | E |
| 14 | Select Members | `SelectMembersScreen.tsx` | Search, select and deselect, check badge, live count, Next disabled at 0, IDs passed on | E |
| 15 | Group Details | `GroupDetailsScreen.tsx` | Photo placeholder, name field, members summary, name validation, Create → new Group Chat, appears in the list | E, T |
| 16 | Channel Feed | `ChannelFeedScreen.tsx` | Title, subscribers, text + image posts, times, views, reactions toggle, header → info, existing and new channels | E, T |
| 17 | Channel Information | `ChannelInfoScreen.tsx` | Image, name, description, t.me link, subscribers, Mute button, Open Feed | E |
| 18 | New Channel | `NewChannelScreen.tsx` | Image placeholder, name + description, Create Channel button, validation, opens the new feed with demo posts, appears in the list | E, T |
| 19 | Settings | `SettingsScreen.tsx` | Avatar, name, phone (the one entered at sign-in), username, sections, Chat Appearance; Night Mode, About, Reset and Log Out all work (no dead buttons) | E |
| 20 | Chat Appearance | `ChatAppearanceScreen.tsx` | Day/Night, 6 accents, text size 12–24, live preview built from the real MessageBubble, applies to every chat, persisted | E |

## Beyond the assignment (2026-12-26)

| Feature | Verified |
|---|---|
| Reply (swipe or menu), forward, edit, delete, copy, pin, reactions, double-tap heart | E, T |
| Emoji keyboard, photo attachments, simulated voice messages (hold, cancel, play) | E, T |
| "typing" and simulated answers, also while the chat is closed; switch in Settings | E, T |
| Folder tabs, selection mode, drafts, hiding compose button | E, T |
| Floating glass bars, bottom tab bar with drag, gradient bubbles (2026-12-28) | E |
| Folding profile header, full-width photo, circular theme change, photo viewer with zoom and drag to close | E |

## Workflows (section 9)

| Flow | Path | Verified |
|---|---|---|
| A | Welcome → Phone → Code → Chat List | E (run twice, including after Reset) |
| B | Chat List → Search → conversation | E (searched "lib" and opened Campus News) |
| C | Chat List → Contacts → Private Chat | E (Ava, a contact with no previous chat) |
| D | Private Chat → Profile → Shared Media → Viewer | E |
| E | New Message → Select Members → Details → Group Chat → Group Info | E |
| F | Existing Group → Group Info → Shared Media | E (CS301 Study Group) |
| G | Existing Channel → Channel Info | E |
| H | New Channel → Feed → Info | E (from the ⋮ menu of the chat list, and from New Message) |
| I | Settings → Chat Appearance | E |

## Cross-cutting requirements

| Requirement | Status |
|---|---|
| TypeScript types for User, Contact, Conversation, PrivateChat, Group, Channel, Message, ChannelPost, MediaItem, AppearanceSettings (`src/models/types.ts`) | Done (S) |
| Navigation passes IDs only; screens read entities from shared state | Done (S) |
| Context + reducer for data, Context for appearance, both persisted with AsyncStorage | Done (E: survived app restarts; T: reducer) |
| Reset to the initial demo state (Settings → Reset Demo Data) | Done (E) |
| Reusable components: Avatar, ScreenHeader, ConversationListItem, ContactListItem, MessageBubble, MessageComposer, DateSeparator, SearchInput, SettingsRow, MediaGrid, ChannelPost, PrimaryButton (plus FAB, EmptyState, ProfileHeader, ChatView, Glass, MainTabBar) | Done (S) |
| Light and dark themes | Done (E) |
| Android back button | Done (E: native stack; menus, selection mode and the country picker close on Back) |
| Offline, no backend, fictional data, demo code 12345 | Done (S) |
| Local assets, bundled with the app (built by `scripts/import_photos.py` and `scripts/generate_assets.py`) | Done (S) |
| README, DEMO_GUIDE, AI_USAGE, .gitignore, lock file committed, staged git commits | Done |
| Video narrated by the student | Done: https://youtu.be/i2TLq-gS--U |
