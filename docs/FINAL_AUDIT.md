# Final Audit

Independent QA audit of the Telegram UI Prototype, done on 2026-12-05 by the AI (Claude Opus 5.5 in Claude Code). Existing checklists were not trusted. Each item was re-checked in the source code, by the automated checks, or on the emulator during this audit.

## Status key

- **PASS**: verified during this audit, by running it on the emulator or by an automated check.
- **FAIL**: missing or broken.
- **UNVERIFIED**: cannot be confirmed in this environment. The reason and the steps to check it are given.

"Emulator" means Android emulator Pixel 8 Pro (Android 16 image) running the app in Expo Go (SDK 58), driven with `adb` and read back through the Android UI tree (`uiautomator dump`) and screenshots.

## 1. Sources and their limits

| Source | Status | Effect on this audit |
|---|---|---|
| `ASSIGNMENT.md` | **Not in the project folder** | The master prompt (`docs/ai-evidence/master-prompt.md`) was used as the requirement source. Conformity with the instructor's original text is **UNVERIFIED**. |
| Telegram Android reference screenshots | **No reference directory exists** | No side-by-side visual comparison was possible. Visual fidelity against references is **UNVERIFIED** (see section 7). |
| Emulator | Available | Runtime checks below were executed. |
| Physical Android phone, iOS | Not available | **UNVERIFIED**. |

## 2. Automated checks (re-run after the fixes in section 6)

| Check | Command | Result |
|---|---|---|
| Type check | `npx tsc --noEmit` | **PASS**, 0 errors |
| Lint | `npx expo lint` | **PASS**, 0 errors, 0 warnings |
| Unit tests | `npm test` | **PASS**, 15/15 |
| Expo Doctor | `npx expo-doctor` | **PASS**, 20/20 checks (run at the start of the audit; the fixes changed no dependency or config) |

## 3. Targeted checks of subtle failures

| Risk | Where it was checked | Result |
|---|---|---|
| Phone number not passed to verification | Emulator: chose United Kingdom, typed `7700900123`, and the Verification header and text showed `+44 7700900123`. Code: `PhoneNumberScreen.tsx` passes `formatFullPhone(country.dialCode, number)` | **PASS** |
| Country dialing code not updating | Emulator: United States `+1` → United Kingdom: the code changed to `+44` and the placeholder changed to `7700 900123` | **PASS** |
| Phone shown in Settings | Emulator: after signing in with the UK number, Settings showed `+44 7700900123` | **PASS** |
| Search uses static data | `SearchScreen.tsx` calls `search(data, query)` on live context state. Unit test "search finds new messages" passes. Earlier emulator run found the "lib" post in Campus News | **PASS** |
| Contact opens the wrong conversation | `ContactsScreen` and `NewMessageScreen` call `openContactChat(item.id)`, which creates or opens `chat-<contactId>`. Unit test "ensure private chat" passes | **PASS** |
| Messages disappear after navigation | Messages live in the reducer and are saved to AsyncStorage. Unit test plus earlier emulator run: send, go back, reopen, restart app | **PASS** |
| Group member counts wrong | `GroupInfoScreen` and `GroupChatScreen` show `memberIds.length + 1`. The seed's `memberIds` never contain `me` (checked in `seed.ts`), so the user is counted once | **PASS** |
| New groups missing from the chat list | Unit test "create group" checks `sortedConversations`. Earlier emulator run showed the new group in the list | **PASS** |
| Channel description not preserved | Emulator: New Message → New Channel, name "Audit Channel", description "Description kept check" → Channel Info showed the same description | **PASS** |
| Shared Media opens the wrong image | Emulator: CS301 Shared Media → tapped the 2nd tile → the viewer showed that photo's caption ("Navigation diagram from today's lab"), "1 of 2". The viewer looks the photo up by ID, not by position | **PASS** |
| Reaction buttons not updating | Unit test "toggle reaction" passes. Earlier emulator run: 👍 added and removed | **PASS** |
| Appearance preview not updating immediately | The preview reads the same context the controls write to. Earlier emulator run: Night, Violet, 20 pt changed the preview at once | **PASS** |
| Missing pinned, muted or unread indicators | Emulator chat list screenshot (`docs/screenshots/04d-chat-list-online-dots.png`): pin icons, grey muted badge (Mobile Dev Team 5), green unread badge (Omar 1), mute icons | **PASS** |
| Channel MUTE bar | Emulator: Campus News → MUTE → UNMUTE → MUTE | **PASS** |
| Buttons that look functional but do nothing | Code search for empty handlers found none. Rows without an action (files, links, info rows) show no chevron or ripple. Header actions exist only where they work | **PASS** |
| Android Back with the side menu open | Emulator: opened the menu, pressed Back: the menu closed and the app stayed open | **PASS** |
| Submission documentation | README, REQUIREMENTS, DEMO_GUIDE, AI_USAGE exist. The video does not | See section 5 |
| AI usage evidence | `AI_USAGE.md` uses only real material: verbatim master prompt, the unchanged first `MessageBubble` output, a real diff. It states that the student has made no changes | **PASS** (authenticity). A stand-alone prompt/output pair is **UNVERIFIED** (section 5) |

## 4. Screens

| # | Screen | File | Status | Evidence |
|---|---|---|---|---|
| 01 | Welcome | `src/screens/WelcomeScreen.tsx` | PASS | Emulator, this audit (Start Messaging → Phone Number) |
| 02 | Phone Number | `PhoneNumberScreen.tsx` | PASS | Emulator, this audit (country change, submit). Empty and too-short errors on the emulator earlier. "Too long" is unit-tested only, because the field's `maxLength` stops extra digits |
| 03 | Verification Code | `VerificationScreen.tsx` | PASS | Emulator, this audit (`12345` signs in). Wrong code and shake on the emulator earlier |
| 04 | Chat List | `ChatListScreen.tsx` | PASS | Emulator, this audit (screenshot 04d) |
| 05 | Global Search | `SearchScreen.tsx` | PASS | Emulator earlier, unit test, code review this audit |
| 06 | Contacts | `ContactsScreen.tsx` | PASS | Emulator earlier, code review this audit |
| 07 | New Message | `NewMessageScreen.tsx` | PASS | Emulator, this audit (FAB → New Message → New Channel) |
| 08 | Private Chat | `PrivateChatScreen.tsx`, `ChatView.tsx` | PASS | Emulator earlier, unit tests |
| 09 | Contact Profile | `ContactProfileScreen.tsx` | PASS | Emulator earlier |
| 10 | Shared Media | `SharedMediaScreen.tsx` | PASS | Emulator, this audit (group) and earlier (private) |
| 11 | Media Viewer | `MediaViewerScreen.tsx` | PASS | Emulator, this audit (correct photo, "1 of 2") |
| 12 | Group Chat | `GroupChatScreen.tsx` | PASS | Emulator earlier |
| 13 | Group Information | `GroupInfoScreen.tsx` | PASS | Emulator earlier, member-count logic re-checked |
| 14 | Select Members | `SelectMembersScreen.tsx` | PASS | Emulator earlier |
| 15 | Group Details | `GroupDetailsScreen.tsx` | PASS | Emulator earlier, unit test |
| 16 | Channel Feed | `ChannelFeedScreen.tsx` | PASS | Emulator, this audit (new channel feed, MUTE bar) |
| 17 | Channel Information | `ChannelInfoScreen.tsx` | PASS | Emulator, this audit (description, link, subscribers) |
| 18 | New Channel | `NewChannelScreen.tsx` | PASS | Emulator, this audit |
| 19 | Settings | `SettingsScreen.tsx` | PASS | Emulator, this audit (phone, Log Out dialog and sign-out) |
| 20 | Chat Appearance | `ChatAppearanceScreen.tsx` | PASS | Emulator earlier |

"Earlier" means the emulator runs recorded in `REQUIREMENTS.md` and `docs/screenshots/` on the same day. Nothing in those screens changed since, except the items in section 6.

## 5. Items that are FAIL or UNVERIFIED

| Item | Status | File | Explanation | How to verify or fix |
|---|---|---|---|---|
| Narrated demonstration video | **FAIL** (not made yet) | `docs/DEMO_GUIDE.md` | The student must record and narrate it. The AI cannot. | Follow DEMO_GUIDE parts 1–5 and tick the 20-screen checklist. Start with Settings → Reset Demo Data (this audit left an "Audit Channel" and a UK sign-in on the emulator). |
| Conformity with the original assignment | UNVERIFIED | `REQUIREMENTS.md` | `ASSIGNMENT.md` is missing. | Put the instructor's assignment in the project as `ASSIGNMENT.md` and compare it line by line with `REQUIREMENTS.md`. |
| Visual match with reference screenshots | UNVERIFIED | all screens | No reference images were provided or inspected. | Put the reference screenshots in a folder (e.g. `docs/reference/`), then compare each screen with `docs/screenshots/`. |
| Stand-alone AI prompt/output pair | UNVERIFIED | `docs/AI_USAGE.md` §6 | Only needed if the instructor asks for one. None was captured, and none was invented. | Follow AI_USAGE.md section 6. |
| Student's own changes recorded | UNVERIFIED | `docs/AI_USAGE.md` §5 | Currently "None so far". | If you change anything, add a row before submitting. |
| Physical phone and iOS | UNVERIFIED | — | Only the Android emulator was used. | Scan the Expo QR code with Expo Go on a phone and run flow A–I from REQUIREMENTS.md. |
| Small screens and large system font | UNVERIFIED | — | Only the Pixel 8 Pro size was used. | Create a small AVD (e.g. 5", 360 dp wide) or set Android font size to largest, then open Chat List, Private Chat and Settings and look for clipped text. |

## 6. Defects and improvements fixed during this audit

No functional defect was found. These smaller issues were fixed:

| File | Change | Why |
|---|---|---|
| `src/components/ConversationListItem.tsx`, `src/screens/ChatListScreen.tsx` | Green online dot on private-chat avatars when the contact is online, ringed in the list background colour (works in Night mode) | Telegram Android shows this dot in the chat list. `Avatar` already supported it, but nothing used it. Verified on the emulator (Emma, Mia). |
| `src/components/ConversationListItem.tsx` | Removed a ternary whose two branches were identical (`colors.checks`) | Dead code |
| `src/components/MediaGrid.tsx` | Removed an empty `columnWrapperStyle` | Dead code |
| `src/screens/PhoneNumberScreen.tsx` | Hint changed to "Demo: any valid number works, e.g. United States 2025550123." | The old hint said to choose the United States even when another country was selected, but any valid number is accepted |

After these changes: type check, lint and 15/15 tests passed again.

## 7. Visual review (without references)

No Telegram reference screenshots were available, so no claim of a reference comparison is made. The review compared emulator screenshots of this app with the default Telegram Android theme values listed in `docs/AI_USAGE.md` section 4.

Known remaining visual differences:

- Avatars, wallpapers and the logo are original drawings, not Telegram's.
- No archive row, chat folders or stories bar in the chat list.
- Profile headers do not collapse on scroll.
- Settings shows the phone as `+44 7700900123` without grouping the national digits (Telegram groups them, e.g. `+44 7700 900123`).
- The Select Members list moves down when the first chip appears.
- Only 👍 ❤️ 🔥 reactions. No emoji keyboard, attachments or voice button.

## 8. Remaining submission blockers

1. Record and narrate the video (DEMO_GUIDE.md).
2. Check the requirements against the real assignment (add `ASSIGNMENT.md`).
3. If the instructor asks for it, capture a real stand-alone AI prompt/output pair (AI_USAGE.md §6).
4. Record any change you make yourself in AI_USAGE.md §5.
