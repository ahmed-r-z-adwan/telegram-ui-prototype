/**
 * Makes chats feel alive without a server. `send` stores the message, marks
 * it as read a moment later, and lets the other side answer after "typing".
 *
 * It lives above the navigator, so an answer still arrives (and counts as
 * unread) when the user leaves the chat before the contact has replied.
 * Answers can be switched off in Settings > Demo.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { ID, VoiceNote } from '../models/types';
import { pickReply, typingTime } from '../utils/replies';
import { makeId, timestamp, useAppData } from './AppDataContext';

export type Outgoing =
  | { kind: 'text'; text: string }
  | { kind: 'photo'; image: string; caption?: string }
  | { kind: 'voice'; voice: VoiceNote };

export interface SendOptions {
  replyToId?: ID;
  forwardedFrom?: string;
}

interface ChatSimulatorValue {
  /** Contact currently typing, per conversation. */
  typing: Record<ID, ID | undefined>;
  send: (conversationId: ID, message: Outgoing, options?: SendOptions) => void;
  /** The chat on screen, or null. Decides whether an answer is unread. */
  setActiveChat: (conversationId: ID | null) => void;
}

const ChatSimulatorContext = createContext<ChatSimulatorValue | null>(null);

const READ_DELAY = 1100;
const TYPING_DELAY = 1700;

export function ChatSimulatorProvider({ children }: { children: React.ReactNode }) {
  const { data, dispatch } = useAppData();
  const [typing, setTyping] = useState<Record<ID, ID | undefined>>({});
  const activeChat = useRef<ID | null>(null);
  const latest = useRef(data);
  const timers = useRef(new Map<ID, ReturnType<typeof setTimeout>[]>());

  useEffect(() => {
    latest.current = data;
  }, [data]);

  const cancel = useCallback((conversationId: ID) => {
    timers.current.get(conversationId)?.forEach(clearTimeout);
    timers.current.delete(conversationId);
    setTyping((t) => ({ ...t, [conversationId]: undefined }));
  }, []);

  // Signing out or resetting the demo stops everything that is still pending.
  const signedIn = data.session.isSignedIn;
  useEffect(() => {
    const pending = timers.current;
    if (!signedIn) [...pending.keys()].forEach(cancel);
  }, [signedIn, cancel]);

  const send = useCallback<ChatSimulatorValue['send']>(
    (conversationId, message, options = {}) => {
      const state = latest.current;
      const conversation = state.conversations.find((c) => c.id === conversationId);
      if (!conversation) return;

      const id = makeId('m');
      const base = { conversationId, id, date: timestamp(), ...options };
      if (message.kind === 'text') dispatch({ type: 'SEND_MESSAGE', ...base, text: message.text });
      if (message.kind === 'photo') {
        dispatch({ type: 'SEND_PHOTO', ...base, mediaId: makeId('md'), image: message.image, caption: message.caption });
      }
      if (message.kind === 'voice') dispatch({ type: 'SEND_VOICE', ...base, voice: message.voice });
      setTimeout(() => dispatch({ type: 'MARK_MESSAGE_READ', id }), READ_DELAY);

      if (!state.simulateReplies || conversation.kind === 'channel') return;
      const members = conversation.kind === 'group' ? conversation.memberIds : [conversation.contactId];
      if (members.length === 0) return;

      // Several quick messages get one answer: a new message restarts the wait.
      cancel(conversationId);
      const turn = state.messages.filter((m) => m.conversationId === conversationId && m.senderId === 'me').length;
      const sender = members[turn % members.length];
      const reply = pickReply(message.kind, message.kind === 'text' ? message.text : '', turn);
      timers.current.set(conversationId, [
        setTimeout(() => setTyping((t) => ({ ...t, [conversationId]: sender })), TYPING_DELAY),
        setTimeout(() => {
          cancel(conversationId);
          dispatch({
            type: 'RECEIVE_MESSAGE',
            conversationId,
            id: makeId('m'),
            senderId: sender,
            text: reply,
            date: timestamp(),
            isOpen: activeChat.current === conversationId,
            // In a group it must be clear whom the answer is for.
            replyToId: conversation.kind === 'group' ? id : undefined,
          });
        }, TYPING_DELAY + typingTime(reply)),
      ]);
    },
    [cancel, dispatch],
  );

  const setActiveChat = useCallback((conversationId: ID | null) => {
    activeChat.current = conversationId;
  }, []);

  const value = useMemo(() => ({ typing, send, setActiveChat }), [typing, send, setActiveChat]);
  return <ChatSimulatorContext.Provider value={value}>{children}</ChatSimulatorContext.Provider>;
}

export function useChatSimulator(): ChatSimulatorValue {
  const ctx = useContext(ChatSimulatorContext);
  if (!ctx) throw new Error('useChatSimulator must be used inside ChatSimulatorProvider');
  return ctx;
}
