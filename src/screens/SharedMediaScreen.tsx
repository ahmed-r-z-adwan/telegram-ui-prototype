// Screen 10 — Shared Media (Media / Files / Links tabs)
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import MediaGrid from '../components/MediaGrid';
import ScreenHeader from '../components/ScreenHeader';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { colorForId } from '../theme/colors';
import { formatFullDate } from '../utils/format';
import { conversationTitle, findConversation } from '../utils/selectors';

type Tab = 'media' | 'files' | 'links';
const TABS: { key: Tab; label: string }[] = [
  { key: 'media', label: 'Media' },
  { key: 'files', label: 'Files' },
  { key: 'links', label: 'Links' },
];

export default function SharedMediaScreen({ navigation, route }: ScreenProps<'SharedMedia'>) {
  const { conversationId } = route.params;
  const { data } = useAppData();
  const { colors } = useAppearance();
  const [tab, setTab] = useState<Tab>('media');

  const conv = findConversation(data, conversationId);
  const title = conv ? conversationTitle(data, conv) : 'Shared Media';
  const byNewest = <T extends { date: number }>(list: T[]) => [...list].sort((a, b) => b.date - a.date);
  const media = useMemo(() => byNewest(data.media.filter((m) => m.conversationId === conversationId)), [data.media, conversationId]);
  const files = useMemo(() => byNewest(data.files.filter((f) => f.conversationId === conversationId)), [data.files, conversationId]);
  const links = useMemo(() => byNewest(data.links.filter((l) => l.conversationId === conversationId)), [data.links, conversationId]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={title} subtitle="Shared Media">
        <View style={styles.tabs} accessibilityRole="tablist">
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <Pressable
                key={t.key}
                onPress={() => setTab(t.key)}
                style={styles.tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.tabText, { color: active ? colors.headerText : colors.headerSubtext }]}>{t.label}</Text>
                <View style={[styles.indicator, { backgroundColor: active ? colors.headerText : 'transparent' }]} />
              </Pressable>
            );
          })}
        </View>
      </ScreenHeader>

      {tab === 'media' ? (
        <MediaGrid
          items={media}
          onSelect={(item) => navigation.navigate('MediaViewer', { conversationId, mediaId: item.id })}
          ListEmptyComponent={<EmptyState icon="images-outline" title="No media yet" message="Photos shared in this chat will appear here." />}
        />
      ) : null}

      {tab === 'files' ? (
        <FlatList
          data={files}
          keyExtractor={(f) => f.id}
          contentContainerStyle={files.length === 0 ? styles.flexGrow : undefined}
          ListEmptyComponent={<EmptyState icon="document-outline" title="No files yet" message="Files shared in this chat will appear here." />}
          renderItem={({ item }) => {
            const ext = item.name.split('.').pop()?.toUpperCase() ?? 'FILE';
            return (
              <View style={styles.row} accessible accessibilityLabel={`${item.name}, ${item.sizeLabel}`}>
                <View style={[styles.fileIcon, { backgroundColor: colorForId(ext) }]}>
                  <Text style={styles.fileExt}>{ext.slice(0, 4)}</Text>
                </View>
                <View style={[styles.texts, { borderBottomColor: colors.separator }]}>
                  <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
                  <Text style={[styles.sub, { color: colors.textSecondary }]}>{`${item.sizeLabel} · ${formatFullDate(item.date)}`}</Text>
                </View>
              </View>
            );
          }}
        />
      ) : null}

      {tab === 'links' ? (
        <FlatList
          data={links}
          keyExtractor={(l) => l.id}
          contentContainerStyle={links.length === 0 ? styles.flexGrow : undefined}
          ListEmptyComponent={<EmptyState icon="link-outline" title="No links yet" message="Links shared in this chat will appear here." />}
          renderItem={({ item }) => (
            <View style={styles.row} accessible accessibilityLabel={`${item.title}, ${item.url}`}>
              <View style={[styles.linkIcon, { backgroundColor: colorForId(item.url) }]}>
                <Text style={styles.linkLetter}>{item.title.charAt(0).toUpperCase()}</Text>
              </View>
              <View style={[styles.texts, { borderBottomColor: colors.separator }]}>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                <Text style={[styles.sub, { color: colors.textSecondary }]} numberOfLines={2}>{item.description}</Text>
                <View style={styles.urlLine}>
                  <Ionicons name="link" size={14} color={colors.primary} />
                  <Text style={[styles.url, { color: colors.primary }]} numberOfLines={1}>{item.url}</Text>
                </View>
              </View>
            </View>
          )}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  flexGrow: { flexGrow: 1 },
  tabs: { flexDirection: 'row', height: 46 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  tabText: { fontSize: 15, fontWeight: '600', marginBottom: 12 },
  indicator: { height: 3, width: '70%', borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16 },
  fileIcon: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  fileExt: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  linkIcon: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginTop: 12 },
  linkLetter: { color: '#FFFFFF', fontWeight: '700', fontSize: 22 },
  texts: { flex: 1, marginLeft: 14, paddingVertical: 12, paddingRight: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  name: { fontSize: 16, fontWeight: '500' },
  sub: { fontSize: 14, marginTop: 3 },
  urlLine: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  url: { fontSize: 14, flex: 1 },
});
