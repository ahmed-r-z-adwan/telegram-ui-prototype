# Visual Reference

## Chosen baseline

**Telegram for Android 13.4.6** (source commit `4a0740d`, 2026-12-08): the default day theme and the "Dark Blue" night theme. Every screen of this app follows this one version.

### Why this version

Until 2026-12-27 this project followed version 12.2.0 with its blue app bar and side menu. Newer versions of Telegram look very different: the bars are pieces of floating glass, the side menu became a tab bar at the bottom, and settings and profiles are rounded cards. On 2026-12-28 the student chose to follow the version that people see on their phones today, and the whole design was converted. The 12.2.0 version is still in the git history (tag `v2-ready`).

## Sources

1. **The official open-source code** of [Telegram for Android](https://github.com/DrKLO/Telegram/tree/4a0740dc2a41). Colours, sizes and accents were read from it. No code was copied.

| File | What was taken |
|---|---|
| `ThemeColors.java`, `day.attheme` | Day colours |
| `darkblue.attheme` | Night colours |
| `Theme.java` | Accent presets and the gradients of the outgoing bubbles |
| `ActionBar.java`, `ChatAvatarContainer.java` | App bar sizes |
| `DialogCell.java`, `DialogsActivity.java` | Chat list rows, search field, folders |
| `GlassTabsView.java`, `GlassTabView.java`, `MainTabsActivity.java` | Bottom tab bar |
| `ChatActivity.java`, `ChatActivityEnterView.java` | Chat layout and message field |
| `ProfileActivity.java`, `ProfileActionsView.java`, `SettingsActivity.java`, `SharedMediaLayout.java` | Profiles, settings, shared media |

2. **Screenshots of Telegram 13.4.6 on the student's own phone.** Distances were measured on them and the finished screens were compared with them. They show real private chats, so they are **not** part of this repository.

No Telegram logo, picture or drawing was copied. The pictures in this project come from the student's own picture sheets (`scripts/import_photos.py`) or are drawn by `scripts/generate_assets.py`.

## Values used

All colours are in [`src/theme/colors.ts`](../src/theme/colors.ts).

### Day

| Element | Telegram 13.4.6 key | Value | Name in this project |
|---|---|---|---|
| Buttons, switches | `radioBackgroundChecked` | `#229AF0` | `button`, `badge` |
| Links, section titles | `windowBackgroundWhiteBlueHeader` | `#298ACF` | `primary` |
| Names | `chats_name` | `#1A1D21` | `text` |
| Grey texts | `windowBackgroundWhiteGrayText` | `#808384` | `textSecondary` |
| App bar subtitle | `actionBarDefaultSubtitle` | `#79817E` | `headerSubtext` |
| Grey behind the cards | `windowBackgroundGray` | `#F1F1F3` | `sectionBackground` |
| Muted badge | `chats_unreadCounterMuted` | `#BEC3C7` | `badgeMuted` |
| Ticks in the chat list | `chats_sentCheck` | `#46AA36` | `listChecks` |
| Selected tab | `glass_tabSelectedText` | `#0D7FCF` | `tabSelected` |
| Outgoing bubble | `chat_outBubble` | `#EFFFDE` | `outBubble` |
| Time and ticks in it | `chat_outTimeText`, `chat_outSentCheck` | `#70B15C`, `#5DB050` | `outTime`, `checks` |

### Night ("Dark Blue")

| Element | Key | Value |
|---|---|---|
| Background, cards | `windowBackgroundWhite` | `#1D2733` |
| Behind the cards | `windowBackgroundGray` | `#151E27` |
| Bubbles in / out | `chat_inBubble` / `chat_outBubble` | `#232E3B` / `#3E618A` |
| Ticks | `chat_outSentCheck` | `#87C7FF` |
| Unread / muted badge | `chats_unreadCounter` / `…Muted` | `#64B5EF` / `#3E5263` |
| Menus | `actionBarDefaultSubmenuBackground` | `#283848` |

### Accents

"Blue" is the default theme with flat green bubbles. Cyan, Green, Violet, Pink and Orange use Telegram's accent presets: the outgoing bubbles share **one gradient that is fixed to the screen**, so a bubble changes its colour while it scrolls (`src/components/BubbleFill.tsx`).

### Sizes (dp)

| Element | Value |
|---|---|
| Round header buttons and the title pill | 46 |
| Avatar in the title pill | 42 |
| Pinned message pill | 48 high |
| Message field / its round blue button | 44 / 38 |
| Bottom tab bar | 328 × 56, 4 inner margin |
| Chat list row / avatar | 72 / 54 |
| Bubble corners | 17 |
| Cards | 12 from the edge, corner radius 18 |
| Message text | 16 by default, 12 to 24 |

## Behaviour that follows Telegram

- Content scrolls behind blurred glass and melts into the background at the edges.
- The title row of the chat list folds away while scrolling. The search field and the folders stay.
- The bottom tab bar can be tapped, or its marker can be dragged to another tab.
- The profile photo opens to full width with a tap, and shrinks into the camera hole while scrolling.
- Curved bubble tails, swipe left to reply, message menu with a reaction bar, double-tap reaction.
- Hold the microphone to record, slide to cancel. Circular theme change. Photo viewer that grows out of the thumbnail.

Timings and curves were written for this project, so they are close to Telegram's but not identical.

## Known differences that remain

- No calls, stories, archive, QR code, topics, stickers or GIFs. The folders are fixed.
- Settings shows only the sections that work in this prototype.
- Tapping a message opens its menu and so does a long press. In Telegram a long press starts selecting messages.
- Seven quick reactions.
- Accents change the colours of the interface and the bubbles, not the wallpaper.
- Avatars, wallpaper drawings, the logo and the Welcome drawings are not Telegram's own. The Welcome texts were written for this prototype.
- Icons are Ionicons and Material Community Icons, not Telegram's own set.
- The glass is a normal blur. Telegram's newest glass also bends the light at its edges.
