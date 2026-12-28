# Visual Reference

## Chosen baseline

**Telegram for Android 12.2.0** (build 6289, released 2025-11-17), default **"Blue"** day theme with its default accent, and the default **"Dark Blue"** night theme.

### Why 12.2.0 and not the newest version

The newest source (13.3.0, 2026-11-29) was checked as well. From **12.4.0 (2026-02-14)** Telegram's default theme uses a **white** app bar with dark text and blue unread badges. Up to and including **12.2.0**, it uses the classic **blue** app bar (`#527DA3`), green outgoing bubbles and green unread badges. This prototype was built in that classic style, so 12.2.0 was chosen and followed throughout. The values below come from that version's own source code, not from memory.

Switching to the 12.4+ white design would change every screen's header, badges and bubbles. It was not done, because no screenshots of the new layout were available to check other layout changes made in that redesign.

## Sources

All sources are the official open-source Telegram for Android repository, read on 2026-12-05:

| File | Version | What was taken |
|---|---|---|
| [`ThemeColors.java`](https://github.com/DrKLO/Telegram/blob/17b771ef9d3ce5b453395047672531a08299b96a/TMessagesProj/src/main/java/org/telegram/ui/ActionBar/ThemeColors.java) | 12.2.0, commit `17b771e` | Default day colours (used unchanged by the "Blue" theme's default accent) |
| [`darkblue.attheme`](https://github.com/DrKLO/Telegram/blob/17b771ef9d3ce5b453395047672531a08299b96a/TMessagesProj/src/main/assets/darkblue.attheme) | 12.2.0 | Night colours |
| [`Theme.java`](https://github.com/DrKLO/Telegram/blob/17b771ef9d3ce5b453395047672531a08299b96a/TMessagesProj/src/main/java/org/telegram/ui/ActionBar/Theme.java) | 12.2.0 | Default theme and accent options, default wallpaper colours, text sizes |
| [`ActionBar.java`](https://github.com/DrKLO/Telegram/blob/17b771ef9d3ce5b453395047672531a08299b96a/TMessagesProj/src/main/java/org/telegram/ui/ActionBar/ActionBar.java) | 12.2.0 | App bar title and subtitle sizes |
| [`DialogCell.java`](https://github.com/DrKLO/Telegram/blob/17b771ef9d3ce5b453395047672531a08299b96a/TMessagesProj/src/main/java/org/telegram/ui/Cells/DialogCell.java) | 12.2.0 | Chat-list row height, avatar size and position |
| [`SharedConfig.java`](https://github.com/DrKLO/Telegram/blob/17b771ef9d3ce5b453395047672531a08299b96a/TMessagesProj/src/main/java/org/telegram/messenger/SharedConfig.java) | 12.2.0 | Default message text size and bubble corner radius |
| `ThemeColors.java`, `bluebubbles.attheme` | 13.3.0 (master, 2026-11-29) | Only to confirm the white app bar change in 12.4.0 |

No Telegram screenshots, logos or images were downloaded or copied. The pictures in this project come from the student's own picture sheets (`scripts/import_photos.py`) or are drawn by `scripts/generate_assets.py`.

## Values used

### Day ("Blue", default accent)

| Element | Telegram 12.2.0 key | Value | Where in this project |
|---|---|---|---|
| App bar | `actionBarDefault` | `#527DA3` | `colors.ts` → `header` |
| App bar subtitle | `actionBarDefaultSubtitle` | `#D5E8F7` | `headerSubtext` |
| Profile header | `avatar_backgroundActionBarBlue` | `#598FBA` | `profileHeader` |
| Names | `chats_name` | `#222222` | `text` |
| Preview text | `chats_message` | `#8B8D8F` | `textSecondary` |
| Preview sender name | `chats_nameMessage` | `#3C7EB0` | `nameMessage` |
| Unread badge / muted badge | `chats_unreadCounter` / `…Muted` | `#4ECC5E` / `#C6C9CC` | `badge` / `badgeMuted` |
| Online dot | `chats_onlineCircle` | `#4BCB1C` | `Avatar` |
| Compose button | `chats_actionBackground` | `#65A9E0` | `fab` |
| Section headers, links | `windowBackgroundWhiteBlueHeader` | `#3A95D5` | `primary` |
| Dividers | `divider` | `#D9D9D9` | `separator` |
| Grey section background | `windowBackgroundGray` | `#F0F0F0` | `sectionBackground` |
| Bubbles in / out | `chat_inBubble` / `chat_outBubble` | `#FFFFFF` / `#EFFFDE` | `inBubble` / `outBubble` |
| Time in / out | `chat_inTimeText` / `chat_outTimeText` | `#A1AAB3` / `#70B15C` | `inTime` / `outTime` |
| Ticks | `chat_outSentCheck(Read)` | `#5DB050` | `checks` |
| Avatar colours | `avatar_background*` | `#FF845E #FEBB5B #B694F9 #9AD164 #5BCBE3 #5CAFFA #FF8AAC` | `AVATAR_COLORS` |
| Sender names in groups | `avatar_nameInMessage*` | `#CC5049 #D67722 #955CDB #40A920 #309EBA #368AD1 #C7508B` | `NAME_COLORS` |
| Default wallpaper | `MotionBackgroundDrawable` defaults | `#DBDDBB #6BA587 #D5D88D #88B884` | `assets/wallpaper_light.jpg` (own doodles) |
| Accent choices | Blue theme accent options | `#5890C5 #239853 #CE5E82 #7F63C3 #2491AD #D28036` | `ACCENTS` (Blue keeps the untinted default) |

### Night ("Dark Blue")

| Element | Value |
|---|---|
| App bar / profile header | `#242D39` / `#212D3B` |
| Background / sections | `#1D2733` / `#151E27` |
| Bubbles in / out | `#232E3B` / `#3E618A` |
| Time out / ticks | `#8FBCDF` / `#87C7FF` |
| Unread / muted badge | `#64B5EF` / `#3E5263` |
| Composer background | `#212D3B` |
| Compose button | `#5FA3DE` |

### Sizes

| Element | Telegram 12.2.0 | This project |
|---|---|---|
| App bar title | 20 sp, 18 sp with a subtitle; subtitle 14 sp | Same (`ScreenHeader`) |
| Font weights | Regular and Roboto Medium only | Semi-bold (600) replaced by medium (500) everywhere |
| Chat-list row | 72 dp high, 54 dp avatar 10 dp from the edge, name at 78 dp | Same |
| Chat-list time / badge text | 13 sp | Same |
| Message text | 16 sp default | Same (text-size control 12–24) |
| Sender name in groups | (2 × 16 + 10) / 3 = 14 sp | Same |
| Message time | 12 sp | Same |
| Date pill text | 16 − 2 = 14 sp | Same |
| Bubble corner radius | 17 dp | Same |

## Behaviour added on 2026-12-26

These follow how Telegram for Android behaves. They were written from general knowledge of the app, not from its source code, so timings and curves are approximations:

- curved bubble tails and tighter corners between bubbles of the same sender;
- swipe left to reply, message menu with a reaction bar, double-tap reaction, pinned message bar;
- the composer swaps paper clip and microphone for the send button; hold to record, slide to cancel;
- folder tabs whose underline follows the finger, selection mode in the chat list, drafts;
- profile header that folds into the app bar, avatar that opens as a full-width photo;
- circular theme change, photo viewer that grows out of the thumbnail, number pad on the sign-in screens.

## Known differences that remain

- No archive row or stories. The folders are fixed.
- Tapping a message opens the menu and so does a long press; in Telegram a long press starts selecting messages.
- Seven quick reactions; no stickers, GIFs or custom emoji.
- Accents other than Blue tint only the app bar, buttons and outgoing bubbles. Telegram also changes the wallpaper for them.
- Avatars, wallpaper doodles, the logo and the Welcome drawings are not Telegram's own. The Welcome texts are written for this prototype.
- Icons are Ionicons and Material Community Icons, not Telegram's own set.
- Comparison was made with the source values and with emulator screenshots of this app. No Telegram screenshots were available, so the layout of each screen could not be compared picture by picture.
