/** Chat picker for "Forward": private chats and groups. */
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ID } from '../models/types';
import { conversationAvatar, conversationTitle, sortedConversations } from '../utils/selectors';
import Avatar from './Avatar';
import BottomSheet from './BottomSheet';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (conversationId: ID) => void;
}

export default function ForwardSheet({ visible, onClose, onSelect }: Props) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const chats = visible ? sortedConversations(data).filter((c) => c.kind !== 'channel') : [];
  return (
    <BottomSheet visible={visible} title="Forward to..." onClose={onClose}>
      <FlatList
        data={chats}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => {
          const title = conversationTitle(data, item);
          return (
            <Pressable
              onPress={() => {
                onClose();
                onSelect(item.id);
              }}
              android_ripple={{ color: colors.ripple }}
              style={styles.row}
              accessibilityRole="button"
              accessibilityLabel={`Forward to ${title}`}
            >
              <Avatar image={conversationAvatar(data, item)} id={item.id} name={title} size={46} />
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                {title}
              </Text>
            </Pressable>
          );
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 62, paddingHorizontal: 20, gap: 16 },
  name: { flex: 1, textAlign: 'left', fontSize: 16, fontWeight: '500' },
});
