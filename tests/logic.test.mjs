/**
 * Unit tests for the app's pure logic (no React Native needed).
 * Run with:  npm test   (uses Node's built-in test runner; Node 22.18+
 * strips TypeScript types from the imported .ts files automatically).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { StackRouter } from '@react-navigation/routers';

import { appReducer, toggleReaction } from '../src/context/appReducer.ts';
import { createSeedData, DEMO_CODE } from '../src/data/seed.ts';
import { formatCount, formatDayLabel, hasRtlLine, initials } from '../src/utils/format.ts';
import { emojiOnlyCount } from '../src/utils/emoji.ts';
import { newestTapRouter } from '../src/navigation/newestTapRouter.ts';
import { pickReply, typingTime } from '../src/utils/replies.ts';
import { inFolder, lastActivity, messagesFor, messageSummary, search, sortedConversations } from '../src/utils/selectors.ts';
import { formatFullPhone, isValidCode, slugify, validatePhone, validateTitle } from '../src/utils/validation.ts';
import { formatDuration, makeWaveform } from '../src/utils/voice.ts';

const NOW = new Date('2026-12-05T12:00:00').getTime();
const seed = () => createSeedData(NOW);

test('seed data: every reference points to an existing entity', () => {
  const data = seed();
  const contactIds = new Set(data.contacts.map((c) => c.id));
  const convIds = new Set(data.conversations.map((c) => c.id));
  const mediaIds = new Set(data.media.map((m) => m.id));
  const ids = [...data.conversations, ...data.messages, ...data.posts, ...data.media].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length, 'IDs must be unique');

  for (const c of data.conversations) {
    if (c.kind === 'private') assert.ok(contactIds.has(c.contactId), c.id);
    if (c.kind === 'group') {
      c.memberIds.forEach((m) => assert.ok(contactIds.has(m), `${c.id} member ${m}`));
      assert.ok(c.adminIds.length > 0, `${c.id} needs an admin`);
    }
  }
  for (const m of data.messages) {
    assert.ok(convIds.has(m.conversationId), m.id);
    assert.ok(m.senderId === 'me' || contactIds.has(m.senderId), m.id);
    if (m.mediaId) assert.ok(mediaIds.has(m.mediaId), m.id);
  }
  for (const p of data.posts) {
    assert.ok(convIds.has(p.channelId), p.id);
    if (p.mediaId) assert.ok(mediaIds.has(p.mediaId), p.id);
  }
  [...data.media, ...data.files, ...data.links].forEach((x) => assert.ok(convIds.has(x.conversationId), x.id));
});

test('seed data covers the required demo cases', () => {
  const data = seed();
  const kinds = new Set(data.conversations.map((c) => c.kind));
  assert.deepEqual([...kinds].sort(), ['channel', 'group', 'private']);
  assert.ok(data.conversations.some((c) => c.pinned), 'pinned');
  assert.ok(data.conversations.some((c) => c.muted), 'muted');
  assert.ok(data.conversations.some((c) => c.unreadCount > 0), 'unread');
  assert.ok(data.posts.some((p) => p.mediaId) && data.posts.some((p) => !p.mediaId), 'text + image posts');
  assert.equal(data.session.isSignedIn, false, 'demo starts signed out');
});

test('verification accepts only the demo code', () => {
  assert.equal(DEMO_CODE, '12345');
  assert.equal(isValidCode('12345', DEMO_CODE), true);
  assert.equal(isValidCode('11111', DEMO_CODE), false);
  assert.equal(isValidCode('', DEMO_CODE), false);
});

test('phone validation', () => {
  const us = { minDigits: 10, maxDigits: 10 };
  assert.equal(validatePhone('202 555 0123', us), null);
  assert.match(validatePhone('', us), /enter/);
  assert.match(validatePhone('12345', us), /short/);
  assert.match(validatePhone('123456789012', us), /long/);
});

test('group / channel name validation and slug', () => {
  assert.match(validateTitle('   ', 'group'), /group name/);
  assert.equal(validateTitle('Physics Lab', 'channel'), null);
  assert.match(validateTitle('x'.repeat(65), 'group'), /64/);
  assert.equal(slugify('My Study Notes!'), 'my_study_notes');
});

test('sending a message updates the same conversation and the chat-list preview', () => {
  let data = seed();
  const before = messagesFor(data, 'chat-c-mia').length;
  data = appReducer(data, { type: 'SEND_MESSAGE', conversationId: 'chat-c-mia', id: 'new-1', text: '  Hello Mia  ', date: NOW + 1000 });
  const list = messagesFor(data, 'chat-c-mia');
  assert.equal(list.length, before + 1);
  assert.equal(list.at(-1).text, 'Hello Mia');
  assert.equal(list.at(-1).status, 'sent');
  const conv = data.conversations.find((c) => c.id === 'chat-c-mia');
  assert.equal(lastActivity(data, conv).text, 'Hello Mia');
  // Most recent unpinned chat moves to the top after the pinned ones.
  const order = sortedConversations(data).filter((c) => !c.pinned);
  assert.equal(order[0].id, 'chat-c-mia');

  data = appReducer(data, { type: 'MARK_MESSAGE_READ', id: 'new-1' });
  assert.equal(messagesFor(data, 'chat-c-mia').at(-1).status, 'read');
});

test('empty messages are ignored', () => {
  const data = seed();
  const next = appReducer(data, { type: 'SEND_MESSAGE', conversationId: 'chat-c-mia', id: 'x', text: '   ', date: NOW });
  assert.equal(next, data);
});

test('creating a group keeps the entered name and selected members', () => {
  let data = seed();
  data = appReducer(data, { type: 'CREATE_GROUP', id: 'g-new', title: '  Physics Lab ', memberIds: ['c-ava', 'c-zara'], date: NOW });
  const group = data.conversations.find((c) => c.id === 'g-new');
  assert.equal(group.kind, 'group');
  assert.equal(group.title, 'Physics Lab');
  assert.deepEqual(group.memberIds, ['c-ava', 'c-zara']);
  assert.ok(group.adminIds.includes('me'));
  assert.ok(sortedConversations(data).some((c) => c.id === 'g-new'), 'appears in chat list');
  assert.equal(search(data, 'physics').chats[0].id, 'g-new', 'searchable');
});

test('creating a channel stores name, description and demo posts', () => {
  let data = seed();
  data = appReducer(data, { type: 'CREATE_CHANNEL', id: 'ch-new', title: 'Robotics Club', description: 'Weekly updates', username: 'robotics_club', date: NOW });
  const ch = data.conversations.find((c) => c.id === 'ch-new');
  assert.equal(ch.title, 'Robotics Club');
  assert.equal(ch.description, 'Weekly updates');
  assert.equal(ch.isOwner, true);
  const posts = data.posts.filter((p) => p.channelId === 'ch-new');
  assert.ok(posts.some((p) => p.mediaId) && posts.some((p) => !p.mediaId));
  assert.ok(sortedConversations(data).some((c) => c.id === 'ch-new'));
});

test('reactions toggle on and off', () => {
  let data = seed();
  const count = () => data.posts.find((p) => p.id === 'p-1').reactions.find((r) => r.emoji === '👍');
  const start = count().count;
  data = appReducer(data, { type: 'TOGGLE_REACTION', postId: 'p-1', emoji: '👍' });
  assert.equal(count().count, start + 1);
  assert.equal(count().chosen, true);
  data = appReducer(data, { type: 'TOGGLE_REACTION', postId: 'p-1', emoji: '👍' });
  assert.equal(count().count, start);
  assert.equal(count().chosen, false);
});

test('mute toggle and mark-as-read', () => {
  let data = seed();
  data = appReducer(data, { type: 'TOGGLE_MUTE', conversationId: 'chat-c-emma' });
  assert.equal(data.conversations.find((c) => c.id === 'chat-c-emma').muted, true);
  data = appReducer(data, { type: 'MARK_CONVERSATION_READ', conversationId: 'chat-c-liam' });
  assert.equal(data.conversations.find((c) => c.id === 'chat-c-liam').unreadCount, 0);
});

test('opening a contact without a chat creates exactly one private chat', () => {
  let data = seed();
  data = appReducer(data, { type: 'ENSURE_PRIVATE_CHAT', contactId: 'c-ava', date: NOW });
  data = appReducer(data, { type: 'ENSURE_PRIVATE_CHAT', contactId: 'c-ava', date: NOW });
  assert.equal(data.conversations.filter((c) => c.id === 'chat-c-ava').length, 1);
  // Empty private chats are not listed until a message is sent.
  assert.ok(!sortedConversations(data).some((c) => c.id === 'chat-c-ava'));
});

test('sign in stores the phone number; sign out returns to welcome', () => {
  let data = seed();
  data = appReducer(data, { type: 'SIGN_IN', phone: '+1 2025550123' });
  assert.equal(data.session.isSignedIn, true);
  assert.equal(data.me.phone, '+1 2025550123');
  data = appReducer(data, { type: 'SIGN_OUT' });
  assert.equal(data.session.isSignedIn, false);
});

test('global search groups chats and messages and handles no results', () => {
  const data = seed();
  const r = search(data, 'coffee');
  assert.ok(r.messages.some((m) => m.conversationId === 'chat-c-emma'));
  assert.ok(search(data, 'emma').chats.some((c) => c.id === 'chat-c-emma'));
  assert.ok(search(data, 'library').messages.some((m) => m.conversationId === 'ch-campus'), 'channel posts searchable');
  const none = search(data, 'zzzz-nothing');
  assert.equal(none.chats.length + none.messages.length, 0);
  assert.equal(search(data, '   ').chats.length, 0);
});

test('formatting helpers', () => {
  assert.equal(formatCount(12480), '12.4K');
  assert.equal(formatCount(2930), '2.9K');
  assert.equal(formatCount(1020), '1K');
  assert.equal(formatCount(999), '999');
  assert.equal(formatCount(2500000), '2.5M');
  assert.equal(initials('Ava Thompson'), 'AT');
  assert.equal(formatDayLabel(NOW, NOW), 'Today');
  assert.equal(formatDayLabel(NOW - 86400000, NOW), 'Yesterday');
});

test('full phone number is grouped like the country example', () => {
  assert.equal(formatFullPhone('+1', '2025550123'), '+1 2025550123');
  assert.equal(formatFullPhone('+1', '2025550123', '202 555 0123'), '+1 202 555 0123');
  assert.equal(formatFullPhone('+44', '7700900123', '7700 900123'), '+44 7700 900123');
  assert.equal(formatFullPhone('+44', '770090', '7700 900123'), '+44 7700 90');
});

// ---------------------------------------------------------------------------
// Chat features: replies, reactions, media, voice, editing, folders
// ---------------------------------------------------------------------------

test('replies point to the original message and clear the draft', () => {
  let data = seed();
  data = appReducer(data, { type: 'SET_DRAFT', conversationId: 'chat-c-emma', text: 'Hello th' });
  assert.equal(data.drafts['chat-c-emma'], 'Hello th');
  const target = messagesFor(data, 'chat-c-emma').at(-1);
  data = appReducer(data, { type: 'SEND_MESSAGE', conversationId: 'chat-c-emma', id: 'r-1', text: 'Yes!', date: NOW + 1, replyToId: target.id });
  assert.equal(messagesFor(data, 'chat-c-emma').at(-1).replyToId, target.id);
  assert.equal(data.drafts['chat-c-emma'], '');
});

test('message reactions: one per user, replace and remove', () => {
  const start = [{ emoji: '👍', count: 3, chosen: false }];
  const liked = toggleReaction(start, '👍');
  assert.deepEqual(liked, [{ emoji: '👍', count: 4, chosen: true }]);
  const swapped = toggleReaction(liked, '🔥');
  assert.deepEqual(swapped, [{ emoji: '👍', count: 3, chosen: false }, { emoji: '🔥', count: 1, chosen: true }]);
  assert.deepEqual(toggleReaction(swapped, '🔥'), start);
});

test('a sent photo appears in the chat and in its shared media; deleting removes both', () => {
  let data = seed();
  data = appReducer(data, { type: 'SEND_PHOTO', conversationId: 'chat-c-liam', id: 'ph-1', mediaId: 'md-new', image: 'beach', date: NOW + 1, caption: ' Look ' });
  const message = messagesFor(data, 'chat-c-liam').at(-1);
  assert.equal(message.mediaId, 'md-new');
  assert.equal(message.text, 'Look');
  assert.ok(data.media.some((m) => m.id === 'md-new' && m.conversationId === 'chat-c-liam'));
  data = appReducer(data, { type: 'DELETE_MESSAGE', id: 'ph-1' });
  assert.ok(!data.messages.some((m) => m.id === 'ph-1'));
  assert.ok(!data.media.some((m) => m.id === 'md-new'));
});

test('voice messages have a stable waveform and a readable preview', () => {
  assert.deepEqual(makeWaveform(5, 1), makeWaveform(5, 1));
  assert.ok(makeWaveform(60, 3).every((h) => h > 0 && h <= 1));
  assert.equal(formatDuration(65.9), '1:05');
  let data = seed();
  data = appReducer(data, { type: 'SEND_VOICE', conversationId: 'chat-c-liam', id: 'v-1', voice: { seconds: 3, waveform: makeWaveform(3, 1) }, date: NOW + 1 });
  assert.equal(messageSummary(messagesFor(data, 'chat-c-liam').at(-1)), 'Voice message');
});

test('received messages count as unread only when the chat is closed', () => {
  let data = seed();
  const unread = () => data.conversations.find((c) => c.id === 'chat-c-emma').unreadCount;
  const receive = (id, isOpen) => ({ type: 'RECEIVE_MESSAGE', conversationId: 'chat-c-emma', id, senderId: 'c-emma', text: 'Hi', date: NOW + 1, isOpen });
  data = appReducer(data, receive('in-1', true));
  assert.equal(unread(), 0);
  data = appReducer(data, receive('in-2', false));
  assert.equal(unread(), 1);
  // A reply that arrives after the chat was deleted is dropped.
  data = appReducer(data, { type: 'DELETE_CONVERSATIONS', ids: ['chat-c-emma'] });
  assert.equal(appReducer(data, receive('in-3', false)), data);
});

test('editing marks the message; empty or unchanged edits do nothing visible', () => {
  let data = seed();
  data = appReducer(data, { type: 'SEND_MESSAGE', conversationId: 'chat-c-mia', id: 'e-1', text: 'Helo', date: NOW + 1 });
  data = appReducer(data, { type: 'EDIT_MESSAGE', id: 'e-1', text: 'Hello' });
  const m = data.messages.find((x) => x.id === 'e-1');
  assert.equal(m.text, 'Hello');
  assert.equal(m.isEdited, true);
  assert.equal(appReducer(data, { type: 'EDIT_MESSAGE', id: 'e-1', text: '  ' }), data);
});

test('pinned message is cleared when that message is deleted', () => {
  let data = seed();
  const pinned = () => data.conversations.find((c) => c.id === 'g-study').pinnedMessageId;
  assert.ok(data.messages.some((m) => m.id === pinned()), 'seeded pin exists');
  data = appReducer(data, { type: 'DELETE_MESSAGE', id: pinned() });
  assert.equal(pinned(), undefined);
});

test('chat list selection actions: pin, mute, unread, delete', () => {
  let data = seed();
  const ids = ['chat-c-liam', 'ch-green'];
  const get = (id) => data.conversations.find((c) => c.id === id);
  data = appReducer(data, { type: 'SET_PINNED', ids, pinned: true });
  data = appReducer(data, { type: 'SET_MUTED', ids, muted: true });
  assert.ok(ids.every((id) => get(id).pinned && get(id).muted));
  data = appReducer(data, { type: 'SET_READ', ids, read: true });
  assert.ok(ids.every((id) => get(id).unreadCount === 0));
  data = appReducer(data, { type: 'SET_READ', ids: ['ch-green'], read: false });
  assert.equal(get('ch-green').unreadCount, 1);
  data = appReducer(data, { type: 'DELETE_CONVERSATIONS', ids });
  assert.ok(ids.every((id) => !get(id)));
  assert.ok(!data.posts.some((p) => p.channelId === 'ch-green'));
});

test('a cleared private chat stays in the chat list at the same place', () => {
  assert.ok(messagesFor(seed(), 'chat-c-emma').length > 0);
  const before = sortedConversations(seed()).map((c) => c.id);
  const data = appReducer(seed(), { type: 'CLEAR_HISTORY', conversationId: 'chat-c-emma' });
  assert.equal(messagesFor(data, 'chat-c-emma').length, 0);
  assert.deepEqual(sortedConversations(data).map((c) => c.id), before);
});

test('clearing the history keeps the group but removes messages and media', () => {
  const data = appReducer(seed(), { type: 'CLEAR_HISTORY', conversationId: 'g-study' });
  assert.equal(messagesFor(data, 'g-study').length, 0);
  assert.ok(!data.media.some((m) => m.conversationId === 'g-study'));
  assert.ok(data.conversations.some((c) => c.id === 'g-study'));
});

test('folders split the chat list by kind without losing chats', () => {
  const data = seed();
  const count = (folder) => data.conversations.filter((c) => inFolder(c, folder)).length;
  assert.equal(count('all'), data.conversations.length);
  assert.equal(count('personal') + count('groups') + count('channels'), count('all'));
});

test('right-to-left lines are found', () => {
  assert.equal(hasRtlLine('مرحبا'), true);
  assert.equal(hasRtlLine('123 مرحبا!'), true, 'digits do not decide the direction');
  assert.equal(hasRtlLine('Hello\nمرحبا'), true, 'any line counts');
  assert.equal(hasRtlLine('Hello مرحبا'), false, 'the first letter decides');
  assert.equal(hasRtlLine('OK 👍'), false);
});

test('emoji-only detection', () => {
  assert.equal(emojiOnlyCount('👋'), 1);
  assert.equal(emojiOnlyCount('❤️ 🔥'), 2);
  assert.equal(emojiOnlyCount('👩‍🎓'), 1, 'joined emoji count once');
  assert.equal(emojiOnlyCount('🇵🇸'), 1, 'flags count once');
  assert.equal(emojiOnlyCount('👍👍👍👍'), 0, 'more than three stay normal text');
  assert.equal(emojiOnlyCount('hi 👋'), 0);
  assert.equal(emojiOnlyCount('123'), 0, 'digits are not emoji');
  assert.equal(emojiOnlyCount(''), 0);
});

test('simulated replies are predictable and match the topic', () => {
  assert.equal(pickReply('text', 'Hello Emma', 0), pickReply('text', 'Hello Emma', 0));
  assert.match(pickReply('text', 'coffee?', 0), /café|minutes/);
  assert.notEqual(pickReply('text', 'zzz', 0), pickReply('text', 'zzz', 1), 'turns vary');
  assert.match(pickReply('photo', '', 0), /photo/);
  assert.ok(typingTime('x'.repeat(500)) <= 3200);
});

// --- The newest tap wins -------------------------------------------------------
function stack(...names) {
  let background = false;
  const original = StackRouter({});
  const router = { ...original, ...newestTapRouter(() => background)(original) };
  const options = { routeNames: ['Main', 'Chat', 'Profile', 'Viewer'], routeParamList: {}, routeGetIdList: {} };
  let state = {
    ...original.getInitialState(options),
    routes: names.map((name) => ({ key: `${name}-1`, name })),
    index: names.length - 1,
  };
  const act = (type, source, name, params) => {
    state = router.getStateForAction(state, { type, source: `${source}-1`, payload: name ? { name, params } : undefined }, options) ?? state;
    return state.routes.map((r) => r.name + (r.params?.id ?? '')).join(' > ');
  };
  return { act, leaveApp: () => (background = true) };
}

test('a second tap replaces the screen that was still opening', () => {
  const nav = stack('Main');
  assert.equal(nav.act('NAVIGATE', 'ChatList', 'Chat', { id: 1 }), 'Main > Chat1');
  assert.equal(nav.act('NAVIGATE', 'ChatList', 'Chat', { id: 2 }), 'Main > Chat2');
  assert.equal(nav.act('NAVIGATE', 'ChatList', 'Profile'), 'Main > Profile');
  assert.equal(nav.act('NAVIGATE', 'ChatList', 'Profile'), 'Main > Profile', 'the same tap twice opens it once');
});

test('an old action does nothing after its screen or the app was left', () => {
  const nav = stack('Main', 'Chat', 'Profile');
  assert.equal(nav.act('GO_BACK', 'Profile'), 'Main > Chat');
  assert.equal(nav.act('NAVIGATE', 'Profile', 'Viewer'), 'Main > Chat', 'Profile is closed');
  assert.equal(nav.act('GO_BACK', 'Profile'), 'Main > Chat', 'closing twice closes one screen');
  nav.leaveApp();
  assert.equal(nav.act('NAVIGATE', 'Chat', 'Viewer'), 'Main > Chat', 'nothing opens in the background');
});

test('going back closes the screen that asked, not the one above it', () => {
  assert.equal(stack('Main', 'Viewer', 'Profile').act('GO_BACK', 'Viewer'), 'Main > Profile');
});
