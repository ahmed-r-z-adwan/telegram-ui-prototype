# AI Usage Evidence

The instructor allows and requires AI-assisted development. This file records **what the AI actually did**, using only real material from the development session. Nothing below is invented.

## 1. Tool and session

| Item | Value |
|---|---|
| Tool | Claude Code (Claude desktop app, Code tab) |
| Model | Claude Opus 5.5 (`claude-opus-5-5`) |
| Date | 2026-12-05 |
| Who wrote the code | The AI generated the source files, asset scripts, tests and first documentation. Section 6 lists what I did. |

## 2. Master prompt

The full master prompt, copied verbatim, is in [`ai-evidence/master-prompt.md`](ai-evidence/master-prompt.md).

The second prompt of that day asked for an independent check of all 20 screens. It is copied verbatim in [`ai-evidence/qa-prompt.md`](ai-evidence/qa-prompt.md), and the result is in [`FINAL_AUDIT.md`](FINAL_AUDIT.md).

## 3. Component-generation prompt and its genuine output: `MessageBubble`

**The prompt.** No separate one-component prompt was sent. `MessageBubble` was generated from section 7 of the master prompt, which says:

> The MessageBubble component should be particularly easy for a student to understand and explain. It should receive typed props and demonstrate: Component reuse. Props. Conditional rendering. Incoming and outgoing messages. Timestamp rendering. Read indicators. Theme-aware styling.

**The genuine AI output.** This is the first version the AI wrote. It was copied unchanged before any later edits:
[`ai-evidence/MessageBubble.original.tsx.txt`](ai-evidence/MessageBubble.original.tsx.txt)

**The implementation file.** [`src/components/MessageBubble.tsx`](../src/components/MessageBubble.tsx)

**Parts of the output that were used.** All of it: the props interface, outgoing/incoming alignment, the optional sender name, the optional photo, the time and tick footer, and the theme and text-size styling. It is reused in Private Chat, Group Chat and the Chat Appearance preview.

**Changes made afterwards.** The full diff is in [`ai-evidence/MessageBubble.changes.diff`](ai-evidence/MessageBubble.changes.diff). The AI made all of these changes while testing on the Android emulator:

| Change | Reason found during testing |
|---|---|
| Spacer of 19 / 13 non-breaking spaces instead of plain spaces | The time overlapped the last word of short messages (screenshot of the Emma chat). |
| `padded` gets `paddingBottom`, and `metaPadded` positions the time when a photo also has text | The time sat on the bubble edge under captioned photos. |
| `noBottomPadding` for photo-only bubbles, and `padded` only when there is text | A white strip showed under photos that had no text. |

## 4. Comparison with the Telegram Android reference

**Reference used.** Telegram for Android **13.4.6**, default day and "Dark Blue" night themes. The first versions of this project followed 12.2.0; the design was converted on 2026-12-28 (section 5). The AI read colours and sizes from Telegram's official open-source code, measured distances on screenshots of the student's own phone, and compared the finished screens with them. Those screenshots show real chats and are not in this repository. Sources and values: [`VISUAL_REFERENCE.md`](VISUAL_REFERENCE.md).

| Area | Result in this prototype | Difference from real Telegram |
|---|---|---|
| Main screens | Floating glass tab bar with a marker that can be dragged; chat list with search pill and folder capsule | No calls or stories; the folders are fixed |
| Chats | Doodle wallpaper, glass header, glass message field with a round blue button, bubbles with tails, gradient bubbles for five accents | Wallpaper drawings are not Telegram's; the glass is a normal blur |
| Groups | Coloured sender names, avatar at the end of each run, service messages, replies, forwards, pinned message pill | No topics or admin tools |
| Channels | Wide posts with photo, view counter, reactions and a share button; Mute pill at the bottom | Channel posts offer 👍 ❤️ 🔥 |
| Profiles and settings | Centred photo that shrinks while scrolling or opens to full width, action buttons, rounded cards, coloured setting icons | Fewer sections, because only working ones are shown |
| Night theme | "Dark Blue" values from the source | — |

Emulator screenshots of every screen are in [`screenshots/`](screenshots/).

## 5. Second development session (2026-12-26)

| Item | Value |
|---|---|
| Tool and model | Claude Code, Claude Opus 5.6 (`claude-opus-5-6`) |
| Prompt | The student's own message, verbatim: [`ai-evidence/v2-prompt.md`](ai-evidence/v2-prompt.md) |
| Who wrote the code | The AI. It chose the improvements, wrote them and tested them on the emulator. |
| Research | One extra AI agent searched GitHub for suitable libraries. Its result: keep to the animation libraries that are included in Expo Go and write the components in this repository. |

**How `MessageBubble` changed.** The component kept its idea (facts go in as props, the component decides how to draw them) and gained reply quotes, forwards, reactions, voice messages, large emoji and the curved tail. The full comparison with the first AI output is in [`ai-evidence/MessageBubble.v2.diff`](ai-evidence/MessageBubble.v2.diff).

**Problems found while testing on the emulator, and what was changed**

| Problem | Fix |
|---|---|
| The picture used by the theme animation was shifted upwards: Android's window height leaves out the system bars | Use the full window size (`useSafeAreaFrame`) in every overlay |
| In that picture the app bar was drawn above the drawer | The chat list got its own layer |
| A voice message was sent when Android took the touch for its back gesture | A cancelled touch now cancels the recording |
| Forwarding to another chat could keep the text typed in the first one | Every chat has its own component instance (`key`) |
| The last word of a message wrapped too early because of the invisible spacer | A zero-width space lets the spacer wrap alone |
| A quick swipe between photos also counted as a tap and hid the bar with the name and "n of m" | A tap may not travel further than 12 dp (`ZoomableImage`) |
| Clear History made a private chat disappear from the chat list | The chat keeps its place and shows "History was cleared"; a unit test covers it |
| Status-bar icons were dark on the blue app bar of the sign-in screens | Only the Welcome screen uses dark icons |

### Third session (2026-12-27): real-looking pictures

| Item | Value |
|---|---|
| Tool and model | Claude Code, Claude Opus 5.6 (`claude-opus-5-6`) |
| Request | The student supplied three picture sheets (nine portraits, ten photos, one page of line art) and asked for the weak points of the visuals to be polished. |
| Who wrote the code | The AI: `scripts/import_photos.py`, the changes below, and the documentation. |

| Problem found on the emulator | Fix |
|---|---|
| The chat wallpaper was drawn at the size of the image file, so only a corner of it was visible and the gradient looked flat | It now has the size of the window, and stays still when the keyboard opens (`ChatWallpaper.tsx`) |
| Very fast taps on the sign-in number pad lost digits, because each tap added to the last value that had been drawn | Each tap now adds to the latest value (`PhoneNumberScreen.tsx`, `VerificationScreen.tsx`) |
| Counters from 1,000 to 9,999 were not shortened, and larger ones were rounded | Same rule as `LocaleController.formatShortNumber` in Telegram 12.2.0: 2930 is "2.9K" (`format.ts`, unit test) |

### Fourth session (2026-12-28): the current Telegram design

| Item | Value |
|---|---|
| Tool and model | Claude Code, Claude Opus 5.6 (`claude-opus-5-6`) |
| Request | The student compared the app with Telegram on his phone, saw that the reference version was old, and decided to convert the whole design to the current one. |
| Who wrote the code | The AI wrote and tested it. New files: `Glass.tsx`, `ChatFrame.tsx`, `BubbleFill.tsx`, `MainTabBar.tsx`, `MainTabs.tsx`, `MyProfileScreen.tsx` and others. The side menu was removed. |
| New packages | `expo-blur`, `expo-linear-gradient`, `@react-navigation/bottom-tabs` |

`MessageBubble` gained the gradient background. The comparison with the first AI output is in [`ai-evidence/MessageBubble.v3.diff`](ai-evidence/MessageBubble.v3.diff).

| Problem found on the emulator | Fix |
|---|---|
| The circular theme animation was no longer visible: repainting all views took longer than the animation | The circle now waits until two frames in a row are on time (`ThemeRevealContext.tsx`) |
| At night the glass looked too light, because the blur ignores the background colour of its own target | The background is now a child of the blur target (`Glass.tsx`) |
| The wallpaper ended above the navigation bar, because the window height leaves out the system bars | It now has the size of the whole screen (`ChatWallpaper.tsx`) |
| Titles were not centred next to the back button | The title layer covers the whole bar and keeps the same space on both sides (`ScreenHeader.tsx`) |
| With large system text, letters such as "y" were cut in the chat list | Lines and rows have a minimum height instead of a fixed one (`ConversationListItem.tsx`) |

### Fifth session (2026-12-28): test on a real phone, and speed

| Item | Value |
|---|---|
| Tool and model | Claude Code, Claude Opus 5.6 (`claude-opus-5-6`) |
| Request | The student used the app on his own phone (Samsung Galaxy A53, Android 16), recorded the screen, and reported what was wrong: slow opening, two chats on top of each other after quick taps, a white page on Back, the keyboard over the message field. He asked for one rule, "the newest action wins", and for a lighter app without a loss of quality. |
| Who wrote the code | The AI found the causes, wrote the changes and measured them on the phone and on the emulator. New files: `newestTapRouter.ts`, `LateTap.tsx`, `screenTransition.ts`, `stillness.ts`, `useGlassScroll.ts`, `useCancelOnLeave.ts`, `KeyboardSpace.tsx`. |
| Packages | Added `react-native-keyboard-controller` and `@react-navigation/stack` (it replaces `native-stack`); React Compiler switched on in `app.json` |

| Problem | Cause and fix |
|---|---|
| Two chats opened on top of each other after two quick taps | The second tap arrived while the first screen was still opening. The router now replaces that screen (`newestTapRouter.ts`) |
| With three quick taps, the third one hit a message of the second chat | A tap within 300 ms after a chat opens is handed down to the list, because nobody can react to a new screen that fast (`LateTap.tsx`) |
| White page for about a quarter of a second on Back | The native stack lost the content of a closing screen. The new stack keeps it mounted until Telegram's own 150 ms transition is over (`screenTransition.ts`) |
| Scrolling was heavy | The glass was blurred again in every frame. It now blurs only while the screen is still (`stillness.ts`) |
| Chats opened slowly | Every message had its own swipe gesture. The list now has one gesture that looks up the row under the finger (`SwipeToReply.tsx`). Sheets and blur views are built when they are needed |
| The phone kept drawing for five seconds after a chat with reactions was opened | Old reactions played their pop-up spring every time. Now only a new reaction pops up (`ChatView.tsx`, `ReactionChips.tsx`) |
| The keyboard covered the message field | `KeyboardSpace.tsx` follows the height of the keyboard |
| A draft was lost when the app was closed from the background | Android stops timers there, so the data is now saved at once (`AppDataContext.tsx`) |
| A quick double tap on "Create Channel" made two channels | The action runs once (`NewChannelScreen.tsx`, `GroupDetailsScreen.tsx`) |

The measurements are in [`FINAL_AUDIT.md`](FINAL_AUDIT.md).

## 6. What I did

The AI wrote the code. I decided what to build, tested the app, and asked for the changes.

| Date | What I did | Where it shows |
|---|---|---|
| 2026-12-05 | Sent the prompts for building the app and for checking it | `docs/ai-evidence/` |
| 2026-12-27 | Supplied the pictures for the avatars, the shared photos and the wallpaper. I generated them with ChatGPT. | `scripts/photo-sheets/` |
| 2026-12-28 | Compared the app with Telegram on my phone, saw that the design was old, and chose the current version (13.4.6) | Section 5, fourth session |
| 2026-12-28 | Tested the app on my phone (Galaxy A53), recorded the screen, and reported the problems | Section 5, fifth session |
| 2026-12-28 | Set the rule "the newest action wins": after quick taps, only the last one counts | `src/navigation/newestTapRouter.ts` |
| 2026-12-30 | Recorded the explanation in the video in my own voice and my own words | Demonstration video |

For the video, the AI recorded the app on the emulator, made the code pages, drafted the first text, and joined my recordings with the pictures.
