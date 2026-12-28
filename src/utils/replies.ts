/**
 * Picks the text of a simulated answer. Pure and predictable: the same
 * message and the same `turn` always give the same reply, so the demo can be
 * rehearsed and the function can be tested.
 */
const RULES: { match: RegExp; replies: string[] }[] = [
  { match: /\b(hi|hey|hello|good (morning|evening))\b|👋/i, replies: ['Hey! How are you? 👋', 'Hi there! 😊'] },
  { match: /\b(thanks|thank you|thx)\b|🙏/i, replies: ['Anytime! 😊', 'You are welcome 🙌'] },
  { match: /\b(coffee|lunch|cafe)\b|☕/i, replies: ['Yes! See you at the campus café ☕', 'Perfect, 15 minutes?'] },
  { match: /\b(meet|tomorrow|today|when|time)\b/i, replies: ['Works for me 👍', 'How about 4 pm at the library?'] },
  { match: /\b(project|assignment|video|code|app)\b/i, replies: ['Looks great! Can you show me the code later?', 'Nice progress 🔥'] },
  { match: /\?\s*$/, replies: ['Good question, let me check', 'I think so, yes!'] },
];

const FALLBACK = ['Sounds good 👍', 'Got it!', 'Haha, nice 😄', 'Okay, talk soon!'];
const PHOTO = ['Wow, great photo 😍', 'Love this one!'];
const VOICE = ['Just listened, agreed 👌', 'Got your voice message 🎧'];

export type SentKind = 'text' | 'photo' | 'voice';

export function pickReply(kind: SentKind, text: string, turn: number): string {
  const list =
    kind === 'photo' ? PHOTO : kind === 'voice' ? VOICE : (RULES.find((r) => r.match.test(text))?.replies ?? FALLBACK);
  return list[turn % list.length];
}

/** How long the other side "types": longer answers take longer (ms). */
export function typingTime(reply: string): number {
  return Math.min(3200, 1100 + reply.length * 45);
}
