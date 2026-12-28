/** Emoji data for the emoji panel and a check for emoji-only messages. */

export const QUICK_REACTIONS = ['👍', '👎', '❤️', '🔥', '🎉', '😁', '😢'];

export interface EmojiCategory {
  key: string;
  label: string;
  emojis: string[];
}

const split = (list: string) => list.split(' ');

export const EMOJI_CATEGORIES: EmojiCategory[] = [
  {
    key: '😀',
    label: 'Smileys',
    emojis: split(
      '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😋 😛 😜 🤪 🤨 🧐 🤓 😎 🥳 😏 😒 😔 😕 🙁 😣 😫 🥺 😢 😭 😤 😠 🤯 😳 😱 😨 🤗 🤔 🤭 🤫 😶 😐 😬 🙄 😴 🤤 😷 🤒 🤠',
    ),
  },
  {
    key: '👋',
    label: 'People',
    emojis: split('👋 🤚 ✋ 👌 🤌 🤏 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 👍 👎 ✊ 👊 👏 🙌 👐 🤲 🤝 🙏 💪 👀 🧠 👶 🧒 👩 👨 🧑‍💻 👩‍🎓 👨‍🏫 🦸 🧙'),
  },
  {
    key: '🐱',
    label: 'Animals and nature',
    emojis: split('🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐸 🐵 🐔 🐧 🦉 🐝 🦋 🐢 🐬 🐳 🌵 🌲 🌴 🌱 🍀 🌷 🌹 🌻 🌼 🌙 ⭐ 🌈 ☀️ ⛅ ❄️ 🔥 🌊'),
  },
  {
    key: '🍕',
    label: 'Food',
    emojis: split('🍏 🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥝 🍅 🥑 🌽 🥕 🥐 🍞 🧀 🍳 🥞 🍔 🍟 🍕 🌮 🥗 🍝 🍣 🍦 🍩 🍪 🎂 🍫 ☕ 🍵 🥤'),
  },
  {
    key: '⚽',
    label: 'Activities',
    emojis: split('⚽ 🏀 🏈 ⚾ 🎾 🏐 🎱 🏓 🏸 🥊 🎯 🎮 🎲 🧩 🎨 🎬 🎤 🎧 🎸 🎹 🥁 🏆 🥇 🎉 🎊 🎈 🎁 🚗 🚌 🚲 ✈️ 🚀 🏠 🏫 🏖️ ⛰️ 🏕️'),
  },
  {
    key: '💡',
    label: 'Objects and symbols',
    emojis: split('📱 💻 ⌨️ 🖨️ 📷 🔋 💡 🔦 📚 📖 ✏️ 📝 📌 📎 🔒 🔑 🛠️ ⏰ 📅 💼 💰 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 ✨ 💯 ✅ ❌ ❓ ❗ ➕ 🔔 ♻️'),
  },
];

// One emoji: a pictograph with optional modifier, joined parts (ZWJ), or a flag.
const EMOJI = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*)/gu;

/**
 * Number of emoji if the text is made only of 1 to 3 emoji, otherwise 0.
 * Telegram draws such messages large and without a bubble.
 */
export function emojiOnlyCount(text: string): number {
  const compact = text.replace(/\s+/g, '');
  if (!compact) return 0;
  const found = compact.match(EMOJI);
  if (!found || found.join('') !== compact) return 0;
  return found.length <= 3 ? found.length : 0;
}
