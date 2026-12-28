/**
 * Floating message field of Telegram 13: one glass capsule with the emoji
 * button, the text, the paper clip and a round blue button. The button is the
 * microphone until there is text, then it becomes "send".
 *
 * It also shows what the message refers to (a reply or an edit) and keeps the
 * unsent text as a draft.
 */
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, BackHandler, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withRepeat, withTiming, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import type { VoiceNote } from '../models/types';
import { formatDuration, makeWaveform } from '../utils/voice';
import EmojiPanel from './EmojiPanel';
import { Glass } from './Glass';
import PhotoPickerSheet from './PhotoPickerSheet';
import ScalePressable from './ScalePressable';
import VoiceRecorderButton from './VoiceRecorderButton';

export interface ComposerContext {
  mode: 'reply' | 'edit';
  /** ID of the message being answered or edited. */
  messageId: string;
  title: string;
  text: string;
}

interface Props {
  onSend: (text: string) => void;
  /** Enables the paper clip. Receives image keys. */
  onSendPhotos?: (images: string[]) => void;
  /** Enables the microphone. */
  onSendVoice?: (voice: VoiceNote) => void;
  context?: ComposerContext;
  onCancelContext?: () => void;
  initialText?: string;
  /** Called with the unsent text when the chat is left. */
  onSaveDraft?: (text: string) => void;
  placeholder?: string;
}

export default function MessageComposer({
  onSend,
  onSendPhotos,
  onSendVoice,
  context,
  onCancelContext,
  initialText = '',
  onSaveDraft,
  placeholder = 'Message',
}: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useState(initialText);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [hint, setHint] = useState(false);
  const dragX = useSharedValue(0);
  const canSend = text.trim().length > 0;

  // Editing puts the old text into the field; leaving edit mode empties it.
  const editingId = context?.mode === 'edit' ? context.messageId : undefined;
  const [shownEdit, setShownEdit] = useState<string | undefined>(undefined);
  if (editingId !== shownEdit) {
    setShownEdit(editingId);
    setText(editingId && context ? context.text : '');
  }

  // Choosing "Reply" or "Edit" opens the keyboard right away.
  const contextId = context?.messageId;
  useEffect(() => {
    if (!contextId) return;
    const timer = setTimeout(() => inputRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [contextId]);

  // Save the draft when the chat or the app is left.
  const draft = useRef({ text, onSaveDraft, editingId });
  useEffect(() => {
    draft.current = { text, onSaveDraft, editingId };
  });
  useFocusEffect(
    useCallback(() => {
      const save = () => {
        const last = draft.current;
        if (!last.editingId) last.onSaveDraft?.(last.text.trim());
      };
      const sub = AppState.addEventListener('change', (state) => {
        if (state !== 'active') save();
      });
      return () => {
        sub.remove();
        save();
      };
    }, []),
  );

  // The back button closes the emoji panel before it leaves the chat.
  useEffect(() => {
    if (!emojiOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setEmojiOpen(false);
      return true;
    });
    return () => sub.remove();
  }, [emojiOpen]);

  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 1800);
    return () => clearTimeout(timer);
  }, [hint]);

  const send = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  const toggleEmoji = () => {
    if (emojiOpen) {
      setEmojiOpen(false);
      inputRef.current?.focus();
    } else {
      Keyboard.dismiss();
      setEmojiOpen(true);
    }
  };

  const showMic = !canSend && !!onSendVoice && !editingId;

  return (
    <View style={[styles.dock, { paddingBottom: emojiOpen ? 0 : insets.bottom + 7 }]} pointerEvents="box-none">
      <Glass radius={22} tone="chat">
      {context ? (
        <Animated.View entering={FadeIn.duration(150)} style={styles.context}>
          <View style={styles.contextIcon}>
            <Ionicons name={context.mode === 'reply' ? 'arrow-undo-outline' : 'pencil-outline'} size={24} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={[styles.contextTitle, { color: colors.primary }]} numberOfLines={1}>
              {context.title}
            </Text>
            <Text style={[styles.contextText, { color: colors.textSecondary }]} numberOfLines={1}>
              {context.text}
            </Text>
          </View>
          <Pressable onPress={onCancelContext} style={styles.contextIcon} accessibilityRole="button" accessibilityLabel="Cancel" hitSlop={6}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </Pressable>
        </Animated.View>
      ) : null}

      <View style={styles.bar}>
        {recording ? (
          <RecordingStatus dragX={dragX} />
        ) : (
          <>
            <Pressable
              style={styles.icon}
              onPress={toggleEmoji}
              accessibilityRole="button"
              accessibilityLabel={emojiOpen ? 'Show keyboard' : 'Show emoji'}
              hitSlop={6}
            >
              <MaterialCommunityIcons name={emojiOpen ? 'keyboard-outline' : 'emoticon-outline'} size={26} color={colors.composerIcon} />
            </Pressable>
            <TextInput
              ref={inputRef}
              style={[styles.input, { color: colors.text }]}
              value={text}
              onChangeText={setText}
              onFocus={() => setEmojiOpen(false)}
              placeholder={placeholder}
              placeholderTextColor={colors.composerIcon}
              cursorColor={colors.primary}
              selectionColor={colors.primary}
              multiline
              maxLength={4096}
              accessibilityLabel="Message input"
            />
            {onSendPhotos && !canSend && !editingId ? (
              <Animated.View entering={ZoomIn.duration(140)} exiting={ZoomOut.duration(110)}>
                <Pressable
                  style={styles.clip}
                  onPress={() => {
                    Keyboard.dismiss();
                    setPickerOpen(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Attach photo"
                >
                  <MaterialCommunityIcons name="paperclip" size={25} color={colors.composerIcon} style={styles.clipIcon} />
                </Pressable>
              </Animated.View>
            ) : null}
          </>
        )}

        {showMic || recording ? (
          <VoiceRecorderButton
            recording={recording}
            dragX={dragX}
            onStart={() => setRecording(true)}
            onCancel={() => setRecording(false)}
            onTooShort={() => {
              setRecording(false);
              setHint(true);
            }}
            onFinish={(seconds) => {
              setRecording(false);
              onSendVoice?.({ seconds, waveform: makeWaveform(seconds, Date.now() % 1000) });
            }}
          />
        ) : (
          <ScalePressable
            onPress={send}
            disabled={!canSend}
            style={[styles.send, { backgroundColor: canSend ? colors.button : colors.badgeMuted }]}
            accessibilityLabel={editingId ? 'Save changes' : 'Send message'}
            accessibilityState={{ disabled: !canSend }}
          >
            <Animated.View key={editingId ? 'edit' : 'send'} entering={ZoomIn.duration(140)}>
              <Ionicons name={editingId ? 'checkmark' : 'send'} size={editingId ? 24 : 18} color="#FFFFFF" style={editingId ? null : styles.plane} />
            </Animated.View>
          </ScalePressable>
        )}
      </View>
      </Glass>

      {hint ? (
        <Animated.View entering={FadeIn.duration(120)} exiting={FadeOut.duration(150)} style={[styles.hint, { bottom: insets.bottom + 60 }]} pointerEvents="none">
          <Text style={styles.hintText}>Hold to record a voice message</Text>
        </Animated.View>
      ) : null}

      {emojiOpen ? (
        <EmojiPanel
          bottomInset={insets.bottom}
          onSelect={(emoji) => setText((t) => t + emoji)}
          // Array.from splits by character, so an emoji is removed as a whole.
          onBackspace={() => setText((t) => Array.from(t).slice(0, -1).join(''))}
        />
      ) : null}

      {onSendPhotos ? <PhotoPickerSheet visible={pickerOpen} onClose={() => setPickerOpen(false)} onSend={onSendPhotos} /> : null}
    </View>
  );
}

/** Red dot, running time and "Slide to cancel" while the microphone is held. */
function RecordingStatus({ dragX }: { dragX: ReturnType<typeof useSharedValue<number>> }) {
  const { colors } = useAppearance();
  const [tenths, setTenths] = useState(0);
  const blink = useSharedValue(1);

  useEffect(() => {
    const timer = setInterval(() => setTenths((t) => t + 1), 100);
    blink.set(withRepeat(withTiming(0.15, { duration: 500 }), -1, true));
    return () => clearInterval(timer);
  }, [blink]);

  const dot = useAnimatedStyle(() => ({ opacity: blink.get() }));
  const slide = useAnimatedStyle(() => ({ opacity: 1 + dragX.get() / 120, transform: [{ translateX: dragX.get() * 0.5 }] }));

  return (
    <Animated.View entering={FadeIn.duration(150)} style={styles.recording} accessibilityLabel="Recording">
      <Animated.View style={[styles.dot, { backgroundColor: colors.danger }, dot]} />
      <Text style={[styles.timer, { color: colors.text }]}>{`${formatDuration(tenths / 10)},${tenths % 10}`}</Text>
      <Animated.View style={[styles.slide, slide]}>
        <Ionicons name="chevron-back" size={18} color={colors.textSecondary} />
        <Text style={[styles.slideText, { color: colors.textSecondary }]}>Slide to cancel</Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dock: { paddingHorizontal: 7, paddingTop: 4 },
  bar: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 44 },
  icon: { width: 46, height: 44, alignItems: 'center', justifyContent: 'center' },
  clip: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center' },
  clipIcon: { transform: [{ rotate: '225deg' }] },
  send: { width: 38, height: 38, borderRadius: 19, margin: 3, alignItems: 'center', justifyContent: 'center' },
  plane: { marginLeft: 2 },
  input: { flex: 1, fontSize: 17, lineHeight: 22, paddingTop: 11, paddingBottom: 11, maxHeight: 140 },
  context: { flexDirection: 'row', alignItems: 'center', height: 48, paddingTop: 4 },
  contextIcon: { width: 46, height: 44, alignItems: 'center', justifyContent: 'center' },
  contextTitle: { fontSize: 14, fontWeight: '500' },
  contextText: { textAlign: 'left', fontSize: 14, marginTop: 1 },
  recording: { flex: 1, height: 44, flexDirection: 'row', alignItems: 'center', paddingLeft: 16 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 10 },
  timer: { fontSize: 16, minWidth: 58, fontVariant: ['tabular-nums'] },
  slide: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  slideText: { fontSize: 16 },
  hint: { position: 'absolute', right: 10, backgroundColor: 'rgba(30,38,47,0.92)', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 8 },
  hintText: { color: '#FFFFFF', fontSize: 14 },
});
