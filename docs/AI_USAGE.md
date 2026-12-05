# AI Usage Evidence

The instructor allows and requires AI-assisted development. This file records **what the AI actually did**, using only real material from the development session. Nothing below is invented.

## 1. Tool and session

| Item | Value |
|---|---|
| Tool | Claude Code (Claude desktop app, Code tab) |
| Model | Claude Opus 5.5 (`claude-opus-5-5`) |
| Date | 2026-12-05 |
| Who wrote the code | The AI generated every source file, asset script, test and document in this repository during that session. See section 5 for the student's own changes. |

## 2. Master prompt

The full master prompt, copied verbatim, is in [`ai-evidence/master-prompt.md`](ai-evidence/master-prompt.md).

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

**Reference used.** Telegram for Android **12.2.0**, default "Blue" day and "Dark Blue" night themes. At first the AI used colour values from its own knowledge. In a later visual pass the same day, it read the values from Telegram's official open-source code for 12.2.0 and corrected the differences. Sources and values: [`VISUAL_REFERENCE.md`](VISUAL_REFERENCE.md). Corrections: [`FINAL_AUDIT.md`](FINAL_AUDIT.md) section 5.

**What was not available.** No reference screenshots were provided in the project, and the AI did **not** open or download any Telegram screenshots. The match below is judged from emulator screenshots of this app against the source values.

| Area | Result in this prototype | Difference from real Telegram |
|---|---|---|
| Chat list | Blue app bar, hamburger + search, 54 dp avatars, bold names, grey preview, time, green unread / grey muted badges, pin icon, pencil FAB | Avatars are original illustrations; no archive or folders tabs |
| Chats | Doodle wallpaper, white incoming and light-green outgoing bubbles with tail corner, time + ticks inside the bubble, date pills | Wallpaper is an original generated pattern, not Telegram's |
| Groups | Coloured sender names, avatar at the end of each run, service message "You created the group" | No reply/forward features |
| Channels | Wide posts with channel name, photo, view counter, reaction chips, MUTE bar | Reactions limited to 👍 ❤️ 🔥 |
| Profiles and settings | Coloured header with large avatar, round action button on the edge, sectioned info rows, switches | Header does not collapse on scroll |
| Night theme | "Dark Blue" palette (`#1D2733`, `#242D39`, bubbles `#232E3B` / `#3E618A`) | Values from the 12.2.0 source |

Emulator screenshots of every screen are in [`screenshots/`](screenshots/).

## 5. Changes made by the student

**None so far.** Every change listed above was made by the AI. If you change anything before you submit, add a row here, and mention it in the video:

| Date | File | What you changed and why |
|---|---|---|
| | | |

## 6. If you need a separate prompt and output pair

Some instructors want a short, stand-alone prompt plus its answer. To capture a real one:

1. Open a new chat in Claude (or Claude Code) and send a short prompt, for example:
   *"Write a React Native TypeScript component `DateSeparator` that shows a centred, rounded, semi-transparent pill with a date label, like Telegram for Android. Explain each prop."*
2. Take a screenshot that shows both the prompt and the answer, with the date visible. Save it as `docs/ai-evidence/separate-prompt.png`.
3. Copy the answer text into `docs/ai-evidence/separate-output.md`, unchanged.
4. Compare it with `src/components/DateSeparator.tsx` and write down what is the same and what differs.

Do not edit the AI's answer, and do not recreate it later from memory.
