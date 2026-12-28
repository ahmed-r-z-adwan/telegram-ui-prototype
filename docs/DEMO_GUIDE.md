# Demonstration Guide

Use this to record the video. **Record and narrate it yourself, in your own voice.** The guide only gives the order.

## Before recording

1. Run `npx expo start` and open the app on the emulator or phone.
2. Settings → **Reset Demo Data** → Reset, so you start at the Welcome screen with clean data.
   Check that animations are on in the emulator: Android Settings → Accessibility → Color and motion → **Remove animations** must be off.
3. Hide Expo Go's floating gear: open the Expo menu and switch **Tools button** off.
4. Open `src/components/MessageBubble.tsx` in your editor for Part 5.

## Part 1 — Getting started (screens 01–07)

1. **Welcome (01):** swipe through the introduction pages, then tap **Start Messaging**.
2. **Phone Number (02):** tap the country row, choose another country (the code changes), then choose **United States** again. Tap → with an empty or short number to show the error, then enter `2025550123` and tap →.
3. **Verification (03):** the number you typed is shown. Type `11111` to show the error, then `12345`.
4. **Chat List (04):** show the pinned chats (Emma, CS301), unread badges (Liam, Campus News), muted chats (Mobile Dev Team, grey badge), and the green online dots (Emma, Mia). Swipe left to the folders (Personal, Groups, Channels) and back. Long-press **Liam Carter** to show the selection bar, then close it with ✕.
   Scroll the list a little: the title row folds away and the chats pass behind the glass.
5. **Search (05):** tap **Search Chats**, type `campus` (Chats and Messages sections, the match is highlighted), then `zzz` (empty state). Clear it, type `campus` again and open the result.
6. **Contacts (06):** go back and tap **Contacts** in the bar at the bottom. Scroll the A–Z list, and tap a contact to open the chat.
7. **New Message (07):** go back to the list and tap the blue button above the bar. Show New Group, New Channel and the contacts.

## Part 2 — Private conversations (screens 08–11)

1. Open **Emma Wilson** (**Private Chat, 08**). Show incoming and outgoing bubbles, times and ✓✓ ticks.
2. Type a message, e.g. *Hello Emma*, and send it. It appears at the bottom with ✓, which turns into ✓✓. The header shows **typing** and Emma answers. Go back: the chat list shows the latest message. Open the chat again: everything is still there.
   - **Best moments to show:** swipe a message to the left to reply to it, tap a message and choose a reaction, hold 🎤 for two seconds to send a voice message, tap 📎 and send two photos, send a single 😍 (it is drawn large).
   - Start the slide-to-cancel after holding 🎤 for a moment. A quick swipe from the screen edge is Android's back gesture.
3. Tap the name in the header → **Contact Profile (09)**. Show the phone, username and bio. Tap the photo to open it to full width, and Back to close it. Scroll up: the photo shrinks into the camera hole. Tap **Mute** and then **Unmute**.
4. Tap **Media** to open **Shared Media (10)**. Switch between Media, Files and Links.
5. Tap a photo → **Media Viewer (11)**. Swipe left and right: the sender, date, caption and "n of m" change. Double-tap to zoom in and out, then drag the photo down to close it.

## Part 3 — Groups and channels (screens 12–18)

1. From the chat list tap the blue button → **New Group** → **Select Members (14)**. Show that the arrow is grey with nobody selected. Select 2–3 contacts (the count and chips update), deselect one, then tap →.
2. **Group Details (15):** tap ✓ with an empty name to show the error. Type a name, e.g. *Physics Lab*, and tap ✓.
3. **Group Chat (12):** your new group opens with the "You created the group" notice. Send a message. Tap the header → **Group Information (13)**: name, member count, members, and the owner label.
4. Go back to the list (the new group is there) and open **CS301 Study Group**. Tap the **Pinned Message** bar. Show the coloured sender names, avatars and date separators. Open its info, then its Shared Media.
5. In the chat list tap ⋮ → **New Channel (18)**. Tap **Create Channel** with no name to show the error. Enter a name and a description, then tap **Create Channel**.
6. **Channel Feed (16):** the demo text and photo posts, views and times. Tap 👍 to add a reaction and tap it again to remove it. Tap the header → **Channel Information (17)**: description, link, subscribers, the **Mute** button, and **Open Feed**.
7. Optional: open **Campus News** to show an existing channel and its Mute button. The round arrow beside a post shares it to another chat.

## Part 4 — Appearance (screens 19–20)

1. Tap **Settings (19)** in the bottom bar. You can also drag the marker of the bar from tab to tab. Show the avatar, name, the phone number you typed at sign-in, the username and the sections.
2. Tap **Chat Appearance (20)**.
3. Tap **Night**: the new theme spreads from your finger and the preview changes immediately. Tap **Day**.
4. Tap several **accent colours**, for example violet: the outgoing bubble gets a gradient, and buttons and titles change.
5. Tap text-size dots from 12 to 24: the preview text resizes.
6. Go back and open the Emma chat with the violet accent. Scroll slowly: the gradient stays on the screen, so the bubbles change their colour. Then set the accent back to blue.

## Part 5 — Code and AI

1. Open `src/components/MessageBubble.tsx` and use the explanation below.
2. Show where it is reused: `src/components/ChatView.tsx` (search for `<MessageBubble`) and `src/screens/ChatAppearanceScreen.tsx` (the preview).
3. Open `docs/AI_USAGE.md`: the master prompt, the `MessageBubble` prompt with its original output (`docs/ai-evidence/MessageBubble.original.tsx.txt`), and the diff of later changes.
4. Explain honestly which changes were made by the AI and which, if any, by you (section 6 of AI_USAGE.md).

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
  reply?: { name: string; text: string; color?: string };  // quoted message
  reactions?: Reaction[];                // emoji pills under the text
  voice?: VoiceNote;                     // simulated voice message
  showTail?: boolean;    // last bubble of a run gets the curved tail
  // ... plus isEdited, forwardedFrom and the press handlers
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
