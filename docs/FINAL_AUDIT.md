# Final Audit

> **Update, 2026-12-28 (evening): real phone and speed.** The app was run in Expo Go on a Samsung Galaxy A53 (SM-A536E, Android 16, 120 Hz). The student used it by hand and recorded the screen; the AI measured it with Android's `dumpsys gfxinfo`. The problems and their causes are in `AI_USAGE.md` section 5.
>
> | Measured on the Galaxy A53 | Before | After |
> |---|---|---|
> | Scrolling a chat: median time per frame | 34 ms | 13–17 ms |
> | Scrolling a chat: late frames | 79% | 8–21% |
> | Scrolling the chat list: median time per frame | 20 ms | 11 ms |
> | Scrolling the chat list: late frames | 32% | 6% |
> | Opening a chat and going back: median time per frame | 26 ms | 21 ms |
> | Opening a chat and going back: late frames | 55% | 40% |
> | Tap on a chat until its first frame, development mode | 680–950 ms | 230–360 ms (first chat after the start: 470 ms) |
> | The same in the optimized mode (`--no-dev --minify`) | not measured | 180–270 ms (first chat: 430 ms) |
>
> The frame values "before" are from the development mode and "after" from the optimized mode, so a part of the gain comes from the mode. In the development mode alone, scrolling a chat went from 34 ms to 14–18 ms. The opening times were measured just before the last small changes. A final change (old reactions no longer bounce when a chat opens) was measured on the emulator only: 13 drawn frames after opening a chat instead of about 125.
>
> - On the phone: no white frame in a recording of open, Back and quick double tap. Two and three quick taps on different chats, in both directions and at two speeds, opened only the last one, and Back returned to the list.
> - On the emulator: one, two and three quick taps on different chats open only the last one; chat then Back, chat then tab, chat then Home; draft after closing the app from the background; photo viewer; double tap on Create Group and Create Channel; clear history, leave a group and a channel; five quick theme changes; Reset Demo Data; sign-in with a wrong and with the right code; swipe to reply.
> - TypeScript 0 errors, ESLint 0 problems, unit tests **33/33**, Expo Doctor **20/20**.
> - Still UNVERIFIED: iOS.

> **Update, 2026-12-28. The visual baseline is now Telegram for Android 13.4.6.** The whole design was converted (see `AI_USAGE.md` section 5 and `VISUAL_REFERENCE.md`), so everything below that mentions 12.2.0, the side menu, the blue app bar or notification switches describes older versions. Checked again on the same emulator (Pixel 8 Pro, Expo Go), starting from Reset Demo Data:
>
> - All 20 screens and the new My Profile tab were opened; the screenshots in `docs/screenshots/` are from this check. Sending, simulated answers, a voice message, reply by swipe, the message menu, sharing a channel post, group and channel creation, chat selection, folder swipe and dragging the tab bar were exercised.
> - Night theme on the main tabs, private chat, group chat and Chat Appearance. Violet accent in both themes.
> - The circular theme change was recorded and inspected frame by frame.
> - 360 dp width with the system font at 130%: chat list, group chat, group information, settings, chat appearance. Clipped letters in the chat list were found and fixed.
> - Compared with screenshots of Telegram 13.4.6 from the student's phone (private, not in the repository): main tabs, menu, chats, channel and profiles. This closes the older item "picture-by-picture match" for those screens; the sign-in and creation screens were not compared with pictures.
> - TypeScript 0 errors, ESLint 0 problems, unit tests **29/29**, Expo Doctor **20/20**.
> - Still UNVERIFIED: a physical phone running this app, and iOS.

> **Update, 2026-12-27.** The drawn portraits, photos and wallpaper were replaced with the student's picture sheets, and three defects were fixed (wallpaper size, lost digits on fast typing, counter format; see `AI_USAGE.md` section 5). Checked on the same emulator from Reset Demo Data: sign-in, chat list, selection, side menu, search, contacts, new message, private and group chat, message menu, profile, shared media, viewer, group and channel information, channel feed, member picker, group form, settings and chat appearance, with Night mode on five screens. New Channel, the Welcome screen and the 360 dp layout were not opened again for screenshots; their layout code did not change. TypeScript 0 errors, ESLint 0 problems, unit tests 29/29, Expo Doctor 20/20.
> The enlarged photos are slightly soft in the full-screen viewer, because each source picture is only about 233 × 187 pixels.

> **Update, 2026-12-26.** After the second development session the app was checked again on the same emulator, starting from Reset Demo Data:
>
> - All 20 screens were opened in one clean run without an error in the log. The screenshots in `docs/screenshots/` are from that run.
> - TypeScript 0 errors, ESLint 0 problems, unit tests **29/29**, Expo Doctor **20/20**.
> - The theme change, profile folding and photo opening were recorded and inspected frame by frame.
> - 360 dp width with the system font at 130% was checked on the chat list, group chat, message menu, group information, member picker and group details (previously UNVERIFIED).
> - Still UNVERIFIED: a physical phone, iOS, and a picture-by-picture comparison with Telegram.
>
> The sections below are the audit of 2026-12-05. Screenshot names in them refer to the older pictures, which are in the git history. Where they say that something is missing (replies, voice messages, collapsing header, GitHub repository), it has been added since.

Independent QA and visual audit of the Telegram UI Prototype, done on 2026-12-05 by the AI (Claude Opus 5.5 in Claude Code). The authoritative requirements are the instructor's assignment in [`ASSIGNMENT.md`](../ASSIGNMENT.md) (course MOBC4307-647, due 31 December 2026). Earlier checklists were not trusted. Each item was re-checked in the source code, by automated checks, or on the emulator.

## Status key

- **PASS**: verified, by running it on the emulator or by an automated check.
- **FAIL**: missing or broken.
- **UNVERIFIED**: cannot be confirmed in this environment. The reason and the steps to check it are given.

"Emulator" means the Android emulator Pixel 8 Pro (Android 16 image) running the app in Expo Go (SDK 58), driven with `adb` and read back through the Android UI tree and screenshots.

## 1. Visual baseline

The assignment says: *"Choose Telegram for Android or iOS as your visual reference and follow that version consistently."*

Chosen: **Telegram for Android 12.2.0**, default "Blue" day theme and "Dark Blue" night theme. Colours, sizes, the default wallpaper colours and the accent options were read from that version's official open-source code. The sources, the reason for this version and every value used are in [`docs/VISUAL_REFERENCE.md`](VISUAL_REFERENCE.md).

No Telegram screenshots were available or downloaded. The visual comparison is therefore against source values, not picture against picture.

## 2. Automated checks (after all changes)

| Check | Command | Result |
|---|---|---|
| Type check | `npx tsc --noEmit` | **PASS**, 0 errors |
| Lint | `npx expo lint` | **PASS**, 0 errors, 0 warnings |
| Unit tests | `npm test` | **PASS**, 16/16 (one new test for phone grouping) |
| Expo Doctor | `npx expo-doctor` | **PASS**, 20/20 (re-run after the visual changes) |

## 3. Required screens (assignment section "Required Screens")

| # | Screen | Assignment requirement | Status | Evidence |
|---|---|---|---|---|
| 1 | Welcome | Logo, short introduction, Start Messaging opens Phone Number | PASS | Emulator, after Reset Demo Data |
| 2 | Phone Number | Country selector, dialing code, number field, Continue; code updates with the country; sample number continues | PASS | Emulator: US `+1` → UK `+44`; US and UK numbers continued. "Continue" is Telegram Android's round arrow button, labelled "Continue" for accessibility |
| 3 | Verification Code | Shows the entered number, code boxes, edit option; demo code opens the chat list | PASS | Emulator: "Enter the activation code for +1 202 555 0123", `12345` opened the chat list; "Wrong number? Edit" goes back |
| 4 | Chat List | Avatar, name, preview, time; pinned, unread, muted; search, contacts, settings, compose | PASS | Emulator screenshot `docs/screenshots/04d-chat-list-telegram-12.2.png`: pins (Emma, CS301), green unread badges, grey muted badge, side menu (Contacts, Settings), search, compose |
| 5 | Global Search | Filters local data while typing; Chats and Messages groups; opens the conversation | PASS | Reads live state (`search(data, query)`); unit test; emulator run recorded in REQUIREMENTS.md |
| 6 | Contacts | Alphabetical, avatars, names, status; tap opens that person's chat | PASS | `openContactChat(id)` → `chat-<id>`; unit test; emulator run |
| 7 | New Message | Opened from compose; New Group, New Channel, contacts; each connected | PASS | Emulator: compose → New Message → New Channel opened New Channel |
| 8 | Private Chat | In/out bubbles, times, read ticks, composer; send adds a bubble; header → profile | PASS | Emulator (Day and Night, `08b-private-chat-night.png`); unit tests for sending |
| 9 | Contact Profile | Photo, name, status, username, notification setting; back to chat; shared media | PASS | Emulator run; "Send Message" returns to the same chat |
| 10 | Shared Media | Media grid, Files list, Links previews for the selected chat; thumbnail → viewer | PASS | Emulator: CS301 gallery tile opened the matching photo |
| 11 | Media Viewer | Full-size image, sender, date, caption; move between images; back to gallery | PASS | Emulator: sender, date, caption, "1 of 2", arrows, "Back to gallery" |
| 12 | Group Chat | Several participants, sender names, distinct avatars/colours, date separator, composer; header → info | PASS | Emulator screenshot `12b-group-chat-default-wallpaper.png` |
| 13 | Group Information | Photo, name, description, member count, members, administrator, shared media | PASS | Member count = members + you (seed `memberIds` never includes you); owner/admin labels |
| 14 | Select Members | Searchable list, selection marks, live count, Next enabled with ≥ 1 | PASS | Emulator run; Next disabled at 0 |
| 15 | Group Details | Photo placeholder, name field, members summary; Create opens the chat with the entered name | PASS | Emulator run; unit test |
| 16 | Channel Feed | Title, subscribers, text and image posts, times, views, reactions; header → info | PASS | Emulator: new channel feed, Campus News MUTE/UNMUTE; unit test for reactions |
| 17 | Channel Information | Image, name, description, public link, subscribers, notification toggle, back to feed | PASS | Emulator: entered description shown, `t.me/audit_channel`, 1 subscriber |
| 18 | New Channel | Image placeholder, name, description, Create Channel; name in feed, description in info | PASS | Emulator: "Audit Channel" + "Description kept check" |
| 19 | Settings | Avatar, name, phone, username, labelled sections, Chat Appearance → screen 20 | PASS | Emulator (`19b-settings-night-grouped-phone.png`): phone `+1 202 555 0123`, sections Account / Settings / Demo |
| 20 | Chat Appearance | Light/dark, accents, text size, preview updates immediately | PASS | Preview uses the same context; emulator run (Night, accent, 20 pt) |

## 4. Other assignment requirements

| Requirement | Status | Notes |
|---|---|---|
| Runs on a phone or emulator | PASS | Emulator, and a Galaxy A53 since 2026-12-28 |
| Fictional contacts, chats, media; fixed code; local data; no backend | PASS | `src/data/seed.ts`, code `12345`, AsyncStorage only |
| Correct contact, group or channel across related screens | PASS | Routes pass IDs only; checked on the emulator for chat → profile → media → viewer, group → info → media, channel → info |
| One visual version followed consistently | PASS | Telegram Android 12.2.0 (section 1) |
| Visual consistency with that version | PASS for source values; picture comparison UNVERIFIED | No Telegram screenshots were available |
| AI used during development | PASS | The AI built the project; see `docs/AI_USAGE.md` |
| At least one real prompt and its output saved | PASS | Master prompt (`docs/ai-evidence/master-prompt.md`) and the first `MessageBubble` output (`docs/ai-evidence/MessageBubble.original.tsx.txt`) with the later diff |
| Show in the video where the output is used and what changed | Student to do | `docs/DEMO_GUIDE.md` part 5 |
| README with setup instructions and the demo code | PASS | `README.md` |
| Source code and sample assets in the repository | PASS (local) | Local git repository; not published |
| GitHub repository link | **FAIL** (not created) | The AI was told not to publish. The student must create it and check the link opens |
| Narrated video in the student's own voice, all 20 screens, five parts | **FAIL** (not recorded) | Only the student can record it. Follow `docs/DEMO_GUIDE.md` |
| YouTube link (Unlisted allowed) | **FAIL** (not uploaded) | After recording |

## 5. Visual corrections made against Telegram 12.2.0

| Screen(s) | Before | After (12.2.0 value) | Files |
|---|---|---|---|
| All | Semi-bold (600) titles and names | Roboto Medium (500), the only bold weight Telegram Android uses | 18 component and screen files |
| All headers | Title 19 sp | 20 sp, 18 sp when there is a subtitle | `ScreenHeader.tsx` |
| All | Dividers `#E6E6E6`, subtitle `#D7E5F2`, buttons `#3E88CE` | `#D9D9D9`, `#D5E8F7`, `#3A95D5` | `theme/colors.ts` |
| Chat List | People/megaphone icons before group and channel names | Removed (12.2.0 draws none) | `ConversationListItem.tsx` |
| Chat List | Name at 76 dp, preview sender in the button blue | 78 dp; sender `#3C7EB0` | `ConversationListItem.tsx`, `colors.ts` |
| Chat List | No online indicator | Green dot `#4BCB1C` on online contacts | `ConversationListItem.tsx`, `ChatListScreen.tsx`, `Avatar.tsx` |
| Chat List | Muted badge `#C7C7C7`, compose button `#3E88CE` | `#C6C9CC`, `#65A9E0` | `colors.ts` |
| Chats | Out bubble `#EFFEDD`, out time `#6CAE6A`, radius 16 | `#EFFFDE`, `#70B15C`, radius 17 | `colors.ts`, `MessageBubble.tsx` |
| Chats | Flat green wallpaper | Telegram's default 4-colour gradient under the original doodles | `scripts/generate_assets.py`, `assets/wallpaper_light.jpg` |
| Group Chat | Sender names in the light avatar colours | Telegram's darker name colours; avatars use Telegram's avatar colours | `colors.ts`, `ChatView.tsx` |
| Profiles, Settings | Same colour as the app bar | `#598FBA` | `ProfileHeader.tsx`, `colors.ts` |
| Settings, profiles | Chevrons on some rows | Removed (Telegram Android rows have none) | 4 screens |
| Verification, Settings | `+1 2025550123` | `+1 202 555 0123`, grouped like the country example | `validation.ts`, `PhoneNumberScreen.tsx` |
| Night theme | Invented dark colours | "Dark Blue" values (app bar `#242D39`, bubbles `#232E3B` / `#3E618A`, badge `#64B5EF`, ticks `#87C7FF`) | `colors.ts` |
| Chat Appearance | Invented accent colours | Telegram's accent options | `colors.ts` |

Checked on the emulator after the changes: Welcome, Phone Number, Verification, Chat List, Group Chat, Private Chat (Night), Settings (Day and Night). The other screens use the same palette and components and were not screenshotted again. Screenshots `01`–`21` in `docs/screenshots/` were taken before this visual pass, so their colours are slightly older.

Earlier audit fixes kept: removed dead code in `ConversationListItem.tsx` and `MediaGrid.tsx`; the phone hint now says any valid number works.

## 6. UNVERIFIED items

| Item | File | Explanation | How to verify |
|---|---|---|---|
| Picture-by-picture match with Telegram 12.2.0 | all screens | No Telegram screenshots were available | Put screenshots of Telegram Android (Blue theme) in `docs/reference/` and compare each with this app |
| Physical Android phone | — | Done on 2026-12-28 on a Galaxy A53, see the update at the top | — |
| iOS | — | Not tested; the chosen reference is Android | Not required by the assignment |
| Small screens and large system font | — | Only the Pixel 8 Pro size was used | Use a 360 dp-wide AVD or the largest Android font size; check Chat List, Private Chat, Settings for clipped text |
| Instructor can open the links | — | The links do not exist yet | Open both links in a private browser window before submitting |

## 7. Remaining submission blockers

1. Record and narrate the video in your own voice, all 20 screens, five parts (`docs/DEMO_GUIDE.md`). Start with Settings → Reset Demo Data.
2. Upload the video to YouTube (Unlisted is allowed).
3. Create the GitHub repository and push the project. The AI did not publish anything.
4. Check that both links open from another account, then submit them.
5. If you change anything yourself, record it in `docs/AI_USAGE.md` section 5 and mention it in the video.
