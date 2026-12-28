/**
 * Telegram-style popup menu: a small card that grows out of the place that
 * was touched. Used for the message menu and for the "⋮" menu of the headers.
 */
import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import Icon, { IconName } from './Icon';

export interface PopupItem {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
  /** Starts a new group: a thick gap is drawn above this entry. */
  startsGroup?: boolean;
}

interface Props {
  visible: boolean;
  /** Touch position on the screen. */
  anchor: { x: number; y: number };
  items: PopupItem[];
  onClose: () => void;
  /** Emoji row above the card (messages only). */
  reactions?: { emojis: string[]; chosen?: string; onSelect: (emoji: string) => void };
}

const ITEM_HEIGHT = 48;
const GROUP_GAP = 7;
const CARD_WIDTH = 216;
const REACTION_SIZE = 42;
const REACTION_BAR_HEIGHT = 50;

export default function PopupMenu({ visible, anchor, items, onClose, reactions }: Props) {
  const { colors } = useAppearance();
  const { width, height } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();

  const reactionWidth = reactions ? reactions.emojis.length * REACTION_SIZE + 12 : 0;
  const blockWidth = Math.max(CARD_WIDTH, reactionWidth);
  const gaps = items.filter((item) => item.startsGroup).length;
  const blockHeight = items.length * ITEM_HEIGHT + gaps * GROUP_GAP + 12 + (reactions ? REACTION_BAR_HEIGHT + 8 : 0);

  // Keep the whole menu on screen, whatever was touched.
  const left = Math.min(Math.max(8, anchor.x - blockWidth / 2), width - blockWidth - 8);
  const top = Math.min(Math.max(insets.top + 8, anchor.y - 24), height - insets.bottom - blockHeight - 8);
  const fromRight = anchor.x > width / 2;

  const run = (action: () => void) => {
    onClose();
    action();
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <Animated.View entering={FadeIn.duration(140)} style={[StyleSheet.absoluteFill, reactions ? styles.dim : null]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close menu" />
      </Animated.View>
      <View style={[styles.block, { left, top, width: blockWidth }]} pointerEvents="box-none">
        {reactions ? (
          <Animated.View
            entering={ZoomIn.springify().mass(1).damping(18).stiffness(320)}
            style={[styles.reactions, { backgroundColor: colors.menu, alignSelf: fromRight ? 'flex-end' : 'flex-start' }]}
          >
            {reactions.emojis.map((emoji, i) => (
              <Animated.View key={emoji} entering={ZoomIn.delay(30 + i * 22).springify().mass(1).damping(16).stiffness(300)}>
                <Pressable
                  onPress={() => run(() => reactions.onSelect(emoji))}
                  style={[styles.reaction, emoji === reactions.chosen ? { backgroundColor: colors.ripple } : null]}
                  accessibilityRole="button"
                  accessibilityLabel={`React with ${emoji}`}
                >
                  <Text style={styles.reactionText}>{emoji}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </Animated.View>
        ) : null}
        <Animated.View
          entering={ZoomIn.duration(150)}
          style={[
            styles.card,
            { backgroundColor: colors.menu, alignSelf: fromRight ? 'flex-end' : 'flex-start', transformOrigin: fromRight ? 'top right' : 'top left' },
          ]}
        >
          {items.map((item) => (
            <React.Fragment key={item.label}>
            {item.startsGroup ? <View style={{ height: GROUP_GAP, backgroundColor: colors.menuGap }} /> : null}
            <Pressable
              onPress={() => run(item.onPress)}
              android_ripple={{ color: colors.ripple }}
              style={styles.item}
              accessibilityRole="menuitem"
              accessibilityLabel={item.label}
            >
              <Icon name={item.icon} size={23} color={item.danger ? colors.danger : colors.text} />
              <Text style={[styles.label, { color: item.danger ? colors.danger : colors.text }]} numberOfLines={1}>
                {item.label}
              </Text>
            </Pressable>
            </React.Fragment>
          ))}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: 'rgba(0,0,0,0.22)' },
  block: { position: 'absolute' },
  reactions: {
    flexDirection: 'row',
    alignItems: 'center',
    height: REACTION_BAR_HEIGHT,
    borderRadius: REACTION_BAR_HEIGHT / 2,
    paddingHorizontal: 6,
    marginBottom: 8,
    boxShadow: '0px 2px 10px rgba(0,0,0,0.22)',
  },
  reaction: { width: REACTION_SIZE, height: REACTION_SIZE, borderRadius: REACTION_SIZE / 2, alignItems: 'center', justifyContent: 'center' },
  reactionText: { fontSize: 27 },
  card: { width: CARD_WIDTH, borderRadius: 20, paddingVertical: 6, overflow: 'hidden', boxShadow: '0px 3px 16px rgba(0,0,0,0.2)' },
  item: { flexDirection: 'row', alignItems: 'center', height: ITEM_HEIGHT, paddingHorizontal: 18, gap: 20 },
  label: { fontSize: 16, flex: 1 },
});
