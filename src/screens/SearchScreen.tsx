// Screen 05 — Global Search (chats + messages, filtered while typing)
import React, { useMemo, useState } from 'react';
import { Pressable, SectionList, StyleSheet, Text, View } from 'react-native';

import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import ScreenHeader from '../components/ScreenHeader';
import SearchInput from '../components/SearchInput';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { Conversation, Message } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { formatListDate } from '../utils/format';
import { conversationAvatar, conversationTitle, findConversation, search } from '../utils/selectors';

type Row = { kind: 'chat'; conv: Conversation } | { kind: 'message'; conv: Conversation; message: Message };

export default function SearchScreen(_props: ScreenProps<'Search'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { openConversation } = useConversationNavigation();
  const [query, setQuery] = useState('');

  const sections = useMemo(() => {
    const results = search(data, query);
    const chats: Row[] = results.chats.map((conv) => ({ kind: 'chat', conv }));
    const messages: Row[] = results.messages.flatMap((message) => {
      const conv = findConversation(data, message.conversationId);
      return conv ? [{ kind: 'message' as const, conv, message }] : [];
    });
    return [
      ...(chats.length ? [{ title: 'Chats', data: chats }] : []),
      ...(messages.length ? [{ title: 'Messages', data: messages }] : []),
    ];
  }, [data, query]);

  const renderRow = ({ item }: { item: Row }) => {
    const title = conversationTitle(data, item.conv);
    return (
      <Pressable
        onPress={() => openConversation(item.conv.id)}
        android_ripple={{ color: colors.ripple }}
        style={styles.row}
        accessibilityRole="button"
        accessibilityLabel={item.kind === 'chat' ? `Open ${title}` : `Message in ${title}: ${item.message.text}`}
      >
        <Avatar image={conversationAvatar(data, item.conv)} id={item.conv.id} name={title} size={item.kind === 'chat' ? 46 : 50} />
        <View style={[styles.texts, { borderBottomColor: colors.separator }]}>
          <View style={styles.line}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
              {title}
            </Text>
            {item.kind === 'message' ? (
              <Text style={[styles.date, { color: colors.textSecondary }]}>{formatListDate(item.message.date)}</Text>
            ) : null}
          </View>
          <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.kind === 'message' ? item.message.text : item.conv.kind === 'channel' ? 'Channel' : item.conv.kind === 'group' ? 'Group' : 'Private chat'}
          </Text>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Search"
        center={<SearchInput value={query} onChangeText={setQuery} variant="header" autoFocus placeholder="Search" />}
      />
      <SectionList
        sections={sections}
        keyExtractor={(item) => (item.kind === 'chat' ? `c-${item.conv.id}` : `m-${item.message.id}`)}
        renderItem={renderRow}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.section, { color: colors.primary, backgroundColor: colors.sectionBackground }]}>{section.title}</Text>
        )}
        keyboardShouldPersistTaps="handled"
        stickySectionHeadersEnabled={false}
        contentContainerStyle={sections.length === 0 ? styles.flexGrow : undefined}
        ListEmptyComponent={
          query.trim() ? (
            <EmptyState icon="search" title="No results" message={`No chats or messages match “${query.trim()}”. Try another name or word, e.g. “coffee”.`} />
          ) : (
            <EmptyState icon="search-outline" title="Search Telegram" message="Find chats, groups, channels and messages by typing a name or a word." />
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexGrow: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 12, minHeight: 64 },
  texts: { flex: 1, marginLeft: 12, paddingVertical: 10, paddingRight: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  line: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, fontSize: 16, fontWeight: '500' },
  date: { fontSize: 13, marginLeft: 8 },
  sub: { fontSize: 15, marginTop: 3 },
  section: { fontSize: 15, fontWeight: '500', paddingHorizontal: 16, paddingVertical: 8 },
});
