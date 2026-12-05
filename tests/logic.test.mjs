/**
 * Unit tests for the app's pure logic (no React Native needed).
 * Run with:  npm test   (uses Node's built-in test runner; Node 22.18+
 * strips TypeScript types from the imported .ts files automatically).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { appReducer } from '../src/context/appReducer.ts';
import { createSeedData, DEMO_CODE } from '../src/data/seed.ts';
import { formatCount, formatDayLabel, initials } from '../src/utils/format.ts';
import { lastActivity, messagesFor, search, sortedConversations } from '../src/utils/selectors.ts';
import { formatFullPhone, isValidCode, slugify, validatePhone, validateTitle } from '../src/utils/validation.ts';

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
  assert.equal(formatCount(12480), '12.5K');
  assert.equal(formatCount(2930), '2930');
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
