# Demonstration Guide

Use this to record the video. **Record and narrate it yourself, in your own voice.** The guide only gives the order.

## Before recording

1. Run `npx expo start` and open the app on the emulator or phone.
2. Settings → **Reset Demo Data** → Reset, so you start at the Welcome screen with clean data.
3. Hide Expo Go's floating gear: open the Expo menu and switch **Tools button** off.
4. Open `src/components/MessageBubble.tsx` in your editor for Part 5.

## Part 1 — Getting started (screens 01–07)

1. **Welcome (01):** point at the logo and text, then tap **Start Messaging**.
2. **Phone Number (02):** tap the country row, choose another country (the code changes), then choose **United States** again. Tap → with an empty or short number to show the error, then enter `2025550123` and tap →.
3. **Verification (03):** the number you typed is shown. Type `11111` to show the error, then `12345`.
4. **Chat List (04):** show the pinned chats (Emma, CS301), unread badges (Liam, Campus News), muted chats (Mobile Dev Team, grey badge), and the green online dots (Emma, Mia).
5. **Search (05):** tap 🔍, type `coffee` (Chats and Messages sections), then `zzz` (empty state). Clear it, type `campus` and open the result.
6. **Contacts (06):** go back, tap ☰ → **Contacts**, scroll the A–Z list, and tap a contact to open the chat.
7. **New Message (07):** go back to the list and tap the ✏️ button. Show New Group, New Channel and the contacts.

## Part 2 — Private conversations (screens 08–11)

1. Open **Emma Wilson** (**Private Chat, 08**). Show incoming and outgoing bubbles, times and ✓✓ ticks.
2. Type a message and send it. It appears at the bottom with ✓, which turns into ✓✓. Go back: the chat list preview shows your message. Open the chat again: the message is still there.
3. Tap the name in the header → **Contact Profile (09)**. Show the phone, username and bio. Toggle **Notifications** off and on.
4. Tap **Shared Media (10)**. Switch between Media, Files and Links.
5. Tap a photo → **Media Viewer (11)**. Swipe left and right: the sender, date, caption and "n of m" change. Go back.

## Part 3 — Groups and channels (screens 12–18)

1. From the chat list tap ✏️ → **New Group** → **Select Members (14)**. Show that the arrow is grey with nobody selected. Select 2–3 contacts (the count and chips update), deselect one, then tap →.
2. **Group Details (15):** tap ✓ with an empty name to show the error. Type a name, e.g. *Physics Lab*, and tap ✓.
3. **Group Chat (12):** your new group opens with the "You created the group" notice. Send a message. Tap the header → **Group Information (13)**: name, member count, members, and the owner label.
4. Go back to the list (the new group is there) and open **CS301 Study Group**. Show the coloured sender names, avatars and date separators. Open its info, then its Shared Media.
5. Tap ☰ → **New Channel (18)**. Tap **Create Channel** with no name to show the error. Enter a name and a description, then tap **Create Channel**.
6. **Channel Feed (16):** the demo text and photo posts, views and times. Tap 👍 to add a reaction and tap it again to remove it. Tap the header → **Channel Information (17)**: description, link, subscribers, the notification switch, and **Open Channel Feed**.
7. Optional: open **Campus News** to show an existing channel and its MUTE bar.

## Part 4 — Appearance (screens 19–20)

1. Tap ☰ → **Settings (19)**. Show the avatar, name, the phone number you typed at sign-in, the username and the sections.
2. Tap **Chat Appearance (20)**.
3. Tap **Night**: the preview changes immediately. Tap **Day**.
4. Tap several **accent colours**: the app bar, ticks and outgoing bubble change in the preview.
5. Tap text-size dots from 12 to 24: the preview text resizes.
6. Go back and open any chat to show the settings applied to real chats.

## Part 5 — Code and AI

1. Open `src/components/MessageBubble.tsx` and use the explanation below.
2. Show where it is reused: `src/components/ChatView.tsx` (search for `<MessageBubble`) and `src/screens/ChatAppearanceScreen.tsx` (the preview).
3. Open `docs/AI_USAGE.md`: the master prompt, the `MessageBubble` prompt with its original output (`docs/ai-evidence/MessageBubble.original.tsx.txt`), and the diff of later changes.
4. Explain honestly which changes were made by the AI and which, if any, by you (section 5 of AI_USAGE.md).

## Checklist: all 20 screens in the recording

| # | Screen | Part | ✔ |
|---|---|---|---|
| 01 | Welcome | 1 | ☐ |
| 02 | Phone Number | 1 | ☐ |
| 03 | Verification Code | 1 | ☐ |
| 04 | Chat List | 1 | ☐ |
| 05 | Global Search | 1 | ☐ |
| 06 | Contacts | 1 | ☐ |
| 07 | New Message | 1 | ☐ |
| 08 | Private Chat | 2 | ☐ |
| 09 | Contact Profile | 2 | ☐ |
| 10 | Shared Media | 2 | ☐ |
| 11 | Media Viewer | 2 | ☐ |
| 12 | Group Chat | 3 | ☐ |
| 13 | Group Information | 3 | ☐ |
| 14 | Select Members | 3 | ☐ |
| 15 | Group Details | 3 | ☐ |
| 16 | Channel Feed | 3 | ☐ |
| 17 | Channel Information | 3 | ☐ |
| 18 | New Channel | 3 | ☐ |
| 19 | Settings | 4 | ☐ |
| 20 | Chat Appearance | 4 | ☐ |

---

## MessageBubble explained for beginners

`MessageBubble` draws **one message**. The screen does not care how a bubble looks. It only passes facts about the message as **props**, and the component decides what to draw.

**1. The props (inputs)**

```ts
interface MessageBubbleProps {
  text: string;          // what was written
  date: number;          // when (milliseconds)
  isOutgoing: boolean;   // did I send it?
  status?: 'sending' | 'sent' | 'read';  // only for my messages
  senderName?: string;   // only in groups
  senderColor?: string;
  image?: ImageSourcePropType;           // optional photo
  onImagePress?: () => void;
  showTail?: boolean;    // last bubble of a run gets a sharp corner
}
```

The `?` means "optional": a private chat never passes `senderName`.

**2. Reading the theme.** `useAppearance()` returns the current colours and text size. Bubble colours, time colours and font size come from there, so changing the theme in Chat Appearance redraws every bubble.

**3. Choosing values with `isOutgoing`.**

```ts
const bubbleColor = isOutgoing ? colors.outBubble : colors.inBubble;
```

The row also uses `justifyContent: 'flex-end'` (right side) for my messages and `'flex-start'` (left side) for others.

**4. Conditional rendering.** Each optional part uses `condition ? <Something/> : null`:

- the sender name appears only if `senderName` is given and the message is not mine;
- the photo appears only if `image` is given;
- the ticks appear only if the message is mine and has a `status`. ✓ means sent, ✓✓ means read.

**5. The time.** `formatTime(date)` turns the timestamp into `14:05`. Invisible spaces are added after the text so the time, placed in the bottom-right corner, never covers the last word.

**6. Reuse.** The same component is used in private chats, group chats and the appearance preview. That is why all three always look the same.
