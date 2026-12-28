/**
 * Fictional demonstration dataset. Every name, number, message, file and
 * link here is invented. `createSeedData()` is also used by "Reset Demo Data".
 *
 * It imports no React code, so it can be unit-tested with plain Node.
 */
import type {
  AppData,
  Channel,
  ChannelPost,
  Contact,
  Group,
  MediaItem,
  Message,
  PrivateChat,
  SharedFile,
  SharedLink,
} from '../models/types';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Bar heights of the seeded voice message (made with makeWaveform(9, 7)). */
const VOICE_WAVEFORM = [0.75, 0.62, 0.7, 0.77, 0.75, 0.51, 0.75, 0.55, 0.4, 0.3, 0.47, 0.42, 0.22, 0.45, 0.43, 0.69, 0.56, 0.79, 0.79, 0.67, 0.59, 0.88, 0.82, 0.39, 0.44, 0.58, 0.23, 0.32, 0.4, 0.5, 0.42, 0.46, 0.87, 0.72, 0.68, 0.82];

export const DEMO_CODE = '12345';
export const SAMPLE_PHONE = '+1 202 555 0123';

export function createSeedData(now: number = Date.now()): AppData {
  /** Timestamp `days` days, `hours` hours and `minutes` minutes ago. */
  const ago = (days: number, hours = 0, minutes = 0) =>
    now - days * DAY - hours * HOUR - minutes * MINUTE;

  const contact = (
    id: string,
    firstName: string,
    lastName: string,
    username: string,
    phone: string,
    status: string,
    avatar?: string,
    bio?: string,
  ): Contact => ({
    id,
    firstName,
    lastName,
    username,
    phone,
    status,
    isOnline: status === 'online',
    avatar,
    bio,
  });

  const contacts: Contact[] = [
    contact('c-emma', 'Emma', 'Wilson', 'emma_wilson', '+1 202 555 0141', 'online', 'emma', 'Design student. Coffee first ☕'),
    contact('c-liam', 'Liam', 'Carter', 'liamcarter', '+1 202 555 0178', 'last seen recently', 'liam', 'Backend developer'),
    contact('c-sofia', 'Sofia', 'Martinez', 'sofia_m', '+34 600 555 012', 'last seen 5 minutes ago', 'sofia', 'Hiking & photography'),
    contact('c-noah', 'Noah', 'Brooks', 'noahb', '+44 7700 900123', 'last seen yesterday at 21:40', 'noah'),
    contact('c-mia', 'Mia', 'Johnson', 'mia_j', '+1 202 555 0199', 'online', 'mia', 'UI/UX enthusiast'),
    contact('c-omar', 'Omar', 'Haddad', 'omar_h', '+970 59 555 0101', 'last seen within a week', 'omar', 'Teaching assistant, CS301'),
    contact('c-lina', 'Lina', 'Nasser', 'lina_n', '+970 59 555 0102', 'last seen recently', 'lina'),
    contact('c-daniel', 'Daniel', 'Kim', 'dkim', '+1 202 555 0110', 'last seen 2 hours ago', 'daniel'),
    contact('c-ava', 'Ava', 'Thompson', 'ava_t', '+1 202 555 0155', 'last seen recently'),
    contact('c-ethan', 'Ethan', 'Rivera', 'ethan_r', '+1 202 555 0162', 'last seen a long time ago'),
    contact('c-zara', 'Zara', 'Ali', 'zara_ali', '+44 7700 900456', 'online'),
    contact('c-hugo', 'Hugo', 'Silva', 'hugosilva', '+351 912 555 010', 'last seen within a month'),
  ];

  const privateChat = (
    contactId: string,
    extra: Partial<PrivateChat> = {},
  ): PrivateChat => ({
    id: `chat-${contactId}`,
    kind: 'private',
    contactId,
    pinned: false,
    muted: false,
    unreadCount: 0,
    createdAt: ago(30),
    ...extra,
  });

  const groups: Group[] = [
    {
      id: 'g-study',
      kind: 'group',
      title: 'CS301 Study Group',
      description: 'Mobile development course — questions, notes and deadlines.',
      avatar: 'study_group',
      memberIds: ['c-emma', 'c-liam', 'c-sofia', 'c-omar'],
      adminIds: ['c-omar'],
      ownerId: 'c-omar',
      pinned: true,
      muted: false,
      unreadCount: 0,
      createdAt: ago(40),
    },
    {
      id: 'g-dev',
      kind: 'group',
      title: 'Mobile Dev Team',
      description: 'Sprint planning and code reviews for the campus app.',
      avatar: 'dev_team',
      memberIds: ['c-noah', 'c-mia', 'c-daniel', 'c-lina'],
      adminIds: ['c-noah', 'me'],
      ownerId: 'c-noah',
      pinned: false,
      muted: true,
      unreadCount: 5,
      createdAt: ago(60),
    },
    {
      id: 'g-football',
      kind: 'group',
      title: 'Weekend Football',
      description: 'Friday 6 pm, north field. Bring water!',
      avatar: 'football_club',
      memberIds: ['c-liam', 'c-omar', 'c-daniel', 'c-ethan', 'c-hugo'],
      adminIds: ['c-daniel'],
      ownerId: 'c-daniel',
      pinned: false,
      muted: false,
      unreadCount: 0,
      createdAt: ago(90),
    },
  ];

  const channels: Channel[] = [
    {
      id: 'ch-campus',
      kind: 'channel',
      title: 'Campus News',
      description: 'Official-style fictional news feed for the demo campus.',
      avatar: 'campus_news',
      username: 'campus_news_demo',
      subscriberCount: 12480,
      isOwner: false,
      pinned: false,
      muted: false,
      unreadCount: 3,
      createdAt: ago(200),
    },
    {
      id: 'ch-photo',
      kind: 'channel',
      title: 'Photo Daily',
      description: 'One calm picture every day.',
      avatar: 'photo_daily',
      username: 'photo_daily_demo',
      subscriberCount: 58210,
      isOwner: false,
      pinned: false,
      muted: true,
      unreadCount: 0,
      createdAt: ago(300),
    },
    {
      id: 'ch-green',
      kind: 'channel',
      title: 'Green Tips',
      description: 'Small everyday habits for a greener campus.',
      avatar: 'green_tips',
      username: 'green_tips_demo',
      subscriberCount: 3904,
      isOwner: false,
      pinned: false,
      muted: false,
      unreadCount: 0,
      createdAt: ago(150),
    },
  ];

  const conversations = [
    privateChat('c-emma', { pinned: true }),
    privateChat('c-liam', { unreadCount: 2 }),
    privateChat('c-sofia'),
    privateChat('c-noah', { muted: true }),
    privateChat('c-mia'),
    privateChat('c-omar', { unreadCount: 1 }),
    ...groups,
    ...channels,
  ];

  const media: MediaItem[] = [
    { id: 'md-1', conversationId: 'chat-c-emma', image: 'sunset', senderId: 'c-emma', date: ago(6, 3), caption: 'Sunset from the pier yesterday 🌅' },
    { id: 'md-2', conversationId: 'chat-c-emma', image: 'beach', senderId: 'me', date: ago(5, 2), caption: 'Same beach, different day' },
    { id: 'md-3', conversationId: 'chat-c-emma', image: 'coffee', senderId: 'c-emma', date: ago(2, 5) },
    { id: 'md-4', conversationId: 'chat-c-emma', image: 'flowers', senderId: 'c-emma', date: ago(0, 3, 10), caption: 'Campus garden is blooming' },
    { id: 'md-5', conversationId: 'chat-c-sofia', image: 'mountains', senderId: 'c-sofia', date: ago(3, 1), caption: 'Trail view at 1,800 m' },
    { id: 'md-6', conversationId: 'g-study', image: 'whiteboard', senderId: 'c-omar', date: ago(1, 6), caption: 'Navigation diagram from today\'s lab' },
    { id: 'md-7', conversationId: 'g-study', image: 'notes', senderId: 'c-sofia', date: ago(1, 4), caption: 'My lecture notes, week 9' },
    { id: 'md-8', conversationId: 'g-dev', image: 'city', senderId: 'c-mia', date: ago(4, 2), caption: 'Splash screen idea' },
    { id: 'md-9', conversationId: 'g-football', image: 'forest', senderId: 'c-hugo', date: ago(8) },
    { id: 'md-p1', conversationId: 'ch-photo', image: 'desert', senderId: 'ch-photo', date: ago(1, 2) },
    { id: 'md-p2', conversationId: 'ch-photo', image: 'forest', senderId: 'ch-photo', date: ago(0, 4) },
    { id: 'md-p3', conversationId: 'ch-campus', image: 'city', senderId: 'ch-campus', date: ago(0, 6) },
    { id: 'md-p4', conversationId: 'ch-green', image: 'flowers', senderId: 'ch-green', date: ago(2) },
  ];

  let n = 0;
  const msg = (
    conversationId: string,
    senderId: string,
    text: string,
    date: number,
    extra: Partial<Message> = {},
  ): Message => ({
    id: `m-${++n}`,
    conversationId,
    senderId,
    text,
    date,
    status: 'read',
    ...extra,
  });

  const messages: Message[] = [
    // Emma (pinned private chat with shared media)
    msg('chat-c-emma', 'c-emma', 'Look at this!', ago(6, 3, 1)),
    msg('chat-c-emma', 'c-emma', '', ago(6, 3), { mediaId: 'md-1' }),
    msg('chat-c-emma', 'me', 'Wow, beautiful colours 😍', ago(6, 2, 50), { reactions: [{ emoji: '❤️', count: 1, chosen: false }] }),
    msg('chat-c-emma', 'me', '', ago(5, 2), { mediaId: 'md-2' }),
    msg('chat-c-emma', 'c-emma', 'Did you finish the Telegram UI assignment?', ago(1, 2)),
    msg('chat-c-emma', 'me', 'Almost! Only the appearance screen left.', ago(1, 1, 55)),
    msg('chat-c-emma', 'c-emma', '', ago(0, 3, 10), { mediaId: 'md-4' }),
    msg('chat-c-emma', 'c-emma', 'Coffee after the lecture?', ago(0, 0, 25)),
    // Liam (unread)
    msg('chat-c-liam', 'me', 'Can you review my pull request?', ago(1, 5)),
    msg('chat-c-liam', 'c-liam', 'Sure, sending comments soon', ago(0, 1, 20)),
    msg('chat-c-liam', 'c-liam', 'Left 3 comments, mostly naming 👍', ago(0, 1, 5)),
    msg('chat-c-mia', 'c-mia', 'Quick voice note about the icon set', ago(4, 7)),
    msg('chat-c-mia', 'c-mia', '', ago(4, 6, 40), { voice: { seconds: 9, waveform: VOICE_WAVEFORM } }),
    // Sofia
    msg('chat-c-sofia', 'c-sofia', '', ago(3, 1), { mediaId: 'md-5' }),
    msg('chat-c-sofia', 'me', 'Next time I am coming with you!', ago(3, 0, 40)),
    msg('chat-c-sofia', 'c-sofia', 'Deal. Saturday morning?', ago(2, 22)),
    // Noah (muted)
    msg('chat-c-noah', 'c-noah', 'The build passed on CI', ago(2, 4)),
    msg('chat-c-noah', 'me', 'Great, merging now', ago(2, 3, 50)),
    // Mia
    msg('chat-c-mia', 'me', 'Thanks for the icons!', ago(4, 6), { status: 'sent' }),
    // Omar (unread)
    msg('chat-c-omar', 'c-omar', 'Reminder: demo videos are due Friday.', ago(0, 2, 15)),
    // CS301 Study Group
    msg('g-study', 'c-omar', 'Welcome everyone to the CS301 group!', ago(2, 6)),
    msg('g-study', 'c-emma', 'Hi all 👋', ago(2, 5, 50)),
    msg('g-study', 'c-omar', '', ago(1, 6), { mediaId: 'md-6' }),
    msg('g-study', 'c-sofia', '', ago(1, 4), { mediaId: 'md-7' }),
    msg('g-study', 'c-liam', 'Does the project need React Navigation or Expo Router?', ago(1, 3)),
    msg('g-study', 'c-omar', 'Either is fine, but explain your choice in the video.', ago(1, 2, 45), {
      replyToId: `m-${n}`, // the question right above
      reactions: [
        { emoji: '👍', count: 3, chosen: false },
        { emoji: '🔥', count: 1, chosen: false },
      ],
    }),
    msg('g-study', 'me', 'I used React Navigation with a native stack.', ago(0, 1, 30)),
    msg('g-study', 'c-emma', 'Same here!', ago(0, 1, 10)),
    // Mobile Dev Team (muted, unread)
    msg('g-dev', 'c-noah', 'Sprint planning at 10:00', ago(4, 5)),
    msg('g-dev', 'c-mia', '', ago(4, 2), { mediaId: 'md-8' }),
    msg('g-dev', 'c-daniel', 'Looks great, ship it', ago(4, 1)),
    msg('g-dev', 'c-lina', 'I will update the login screen today', ago(0, 5)),
    msg('g-dev', 'c-noah', 'Please add tests for the reducer', ago(0, 4, 30)),
    msg('g-dev', 'c-mia', 'Dark theme colours pushed', ago(0, 4)),
    msg('g-dev', 'c-daniel', 'Reviewing now', ago(0, 3, 40)),
    msg('g-dev', 'c-lina', 'Done ✅', ago(0, 3, 20)),
    // Weekend Football
    msg('g-football', 'c-daniel', 'Who is in for Friday?', ago(8, 2)),
    msg('g-football', 'c-hugo', '', ago(8), { mediaId: 'md-9' }),
    msg('g-football', 'c-ethan', 'Count me in ⚽', ago(7, 23)),
    msg('g-football', 'c-liam', 'Me too', ago(7, 22)),
  ];

  const reactions = (a: number, b: number, c: number) => [
    { emoji: '👍', count: a, chosen: false },
    { emoji: '❤️', count: b, chosen: false },
    { emoji: '🔥', count: c, chosen: false },
  ];

  const posts: ChannelPost[] = [
    { id: 'p-1', channelId: 'ch-campus', text: 'The library will stay open until midnight during exam week.', date: ago(2, 3), views: 8421, reactions: reactions(312, 120, 44) },
    { id: 'p-2', channelId: 'ch-campus', text: 'New study rooms are open on the 3rd floor of the engineering building.', mediaId: 'md-p3', date: ago(0, 6), views: 5102, reactions: reactions(201, 88, 61) },
    { id: 'p-3', channelId: 'ch-campus', text: 'Reminder: course registration closes on Sunday at 23:59.', date: ago(0, 2), views: 2930, reactions: reactions(95, 12, 7) },
    { id: 'p-4', channelId: 'ch-photo', text: 'Golden dunes just before sunset. Photo #214', mediaId: 'md-p1', date: ago(1, 2), views: 31220, reactions: reactions(1020, 2300, 640) },
    { id: 'p-5', channelId: 'ch-photo', text: 'A quiet forest morning.', mediaId: 'md-p2', date: ago(0, 4), views: 18744, reactions: reactions(840, 1904, 310) },
    { id: 'p-6', channelId: 'ch-green', text: 'Tip #12: Bring a reusable bottle — there are free refill stations in every faculty.', date: ago(3), views: 2110, reactions: reactions(140, 60, 18) },
    { id: 'p-7', channelId: 'ch-green', text: 'Our campus garden this week 🌼', mediaId: 'md-p4', date: ago(2), views: 1987, reactions: reactions(110, 152, 20) },
  ];

  const files: SharedFile[] = [
    { id: 'f-1', conversationId: 'chat-c-emma', name: 'UI_Moodboard.pdf', sizeLabel: '2.4 MB', date: ago(6) },
    { id: 'f-2', conversationId: 'chat-c-emma', name: 'Telegram_Screens_Checklist.docx', sizeLabel: '86 KB', date: ago(2) },
    { id: 'f-3', conversationId: 'g-study', name: 'CS301_Assignment_Brief.pdf', sizeLabel: '512 KB', date: ago(10) },
    { id: 'f-4', conversationId: 'g-study', name: 'Lecture09_Navigation.pptx', sizeLabel: '4.8 MB', date: ago(1, 5) },
    { id: 'f-5', conversationId: 'g-study', name: 'grading_rubric.xlsx', sizeLabel: '41 KB', date: ago(1, 2) },
    { id: 'f-6', conversationId: 'g-dev', name: 'release-notes-v0.3.md', sizeLabel: '12 KB', date: ago(4) },
    { id: 'f-7', conversationId: 'chat-c-sofia', name: 'trail_map.pdf', sizeLabel: '1.1 MB', date: ago(3) },
  ];

  const links: SharedLink[] = [
    { id: 'l-1', conversationId: 'chat-c-emma', url: 'https://example.com/color-palettes', title: 'Colour palettes for mobile apps', description: 'A fictional article about choosing accent colours.', date: ago(5) },
    { id: 'l-2', conversationId: 'chat-c-emma', url: 'https://example.org/coffee-map', title: 'Campus coffee map', description: 'Every café within walking distance.', date: ago(1) },
    { id: 'l-3', conversationId: 'g-study', url: 'https://reactnavigation.org', title: 'React Navigation', description: 'Routing and navigation for React Native apps.', date: ago(2) },
    { id: 'l-4', conversationId: 'g-study', url: 'https://docs.expo.dev', title: 'Expo Documentation', description: 'Guides and API reference for Expo.', date: ago(1, 3) },
    { id: 'l-5', conversationId: 'g-dev', url: 'https://example.net/sprint-board', title: 'Sprint board', description: 'Fictional task board for the team.', date: ago(4) },
  ];

  // The study group starts with a pinned message, like a real course group.
  const study = groups.find((g) => g.id === 'g-study');
  if (study) study.pinnedMessageId = messages.find((m) => m.text.startsWith('Either is fine'))?.id;

  return {
    session: { isSignedIn: false, phone: '' },
    me: {
      id: 'me',
      firstName: 'Alex',
      lastName: 'Morgan',
      username: 'alex_morgan_demo',
      phone: SAMPLE_PHONE,
      avatar: 'me',
      bio: 'Computer science student',
    },
    contacts,
    conversations,
    messages,
    posts,
    media,
    files,
    links,
    drafts: { 'chat-c-sofia': 'Saturday works! What time' },
    simulateReplies: true,
  };
}
