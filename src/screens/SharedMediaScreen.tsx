// Screen 10 — Shared Media (Media / Files / Links tabs)
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import EmptyState from '../components/EmptyState';
import MediaGrid from '../components/MediaGrid';
import { useHeaderSpace } from '../components/Glass';
import ScreenHeader from '../components/ScreenHeader';
import TabPager, { TAB_CAPSULE_SPACE } from '../components/TabPager';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps, SharedTab } from '../navigation/types';
import { colorForId } from '../theme/colors';
import { formatFullDate } from '../utils/format';
import { measurePressed } from '../utils/measure';
import { conversationTitle, findConversation } from '../utils/selectors';
import { glassScroll } from '../utils/stillness';

const TABS: { key: SharedTab; label: string }[] = [
  { key: 'media', label: 'Media' },
  { key: 'files', label: 'Files' },
  { key: 'links', label: 'Links' },
];

export default function SharedMediaScreen({ navigation, route }: ScreenProps<'SharedMedia'>) {
  const { conversationId, tab: initialTab } = route.params;
  const { data } = useAppData();
  const { colors } = useAppearance();

  const insets = useSafeAreaInsets();
  const space = { paddingTop: useHeaderSpace(TAB_CAPSULE_SPACE) + 4, paddingBottom: insets.bottom + 12 };

  const conv = findConversation(data, conversationId);
  const title = conv ? conversationTitle(data, conv) : 'Shared Media';
  const byNewest = <T extends { date: number }>(list: T[]) => [...list].sort((a, b) => b.date - a.date);
  const media = useMemo(() => byNewest(data.media.filter((m) => m.conversationId === conversationId)), [data.media, conversationId]);
  const files = useMemo(() => byNewest(data.files.filter((f) => f.conversationId === conversationId)), [data.files, conversationId]);
  const links = useMemo(() => byNewest(data.links.filter((l) => l.conversationId === conversationId)), [data.links, conversationId]);

  const pages: Record<SharedTab, React.ReactElement> = {
    media: (
      <MediaGrid
        items={media}
        contentStyle={space}
        onSelect={(item, e) =>
          measurePressed(e, (origin) => navigation.navigate('MediaViewer', { conversationId, mediaId: item.id, origin }))
        }
        ListEmptyComponent={<EmptyState icon="images-outline" title="No media yet" message="Photos shared in this chat will appear here." />}
      />
    ),
    files: (
      <FlatList
        {...glassScroll}
        data={files}
        keyExtractor={(f) => f.id}
        contentContainerStyle={[space, files.length === 0 ? styles.flexGrow : null]}
        ListEmptyComponent={<EmptyState icon="document-outline" title="No files yet" message="Files shared in this chat will appear here." />}
        renderItem={({ item }) => {
          const ext = item.name.split('.').pop()?.toUpperCase() ?? 'FILE';
          return (
            <View style={styles.row} accessible accessibilityLabel={`${item.name}, ${item.sizeLabel}`}>
              <View style={[styles.fileIcon, { backgroundColor: colorForId(ext) }]}>
                <Text style={styles.fileExt}>{ext.slice(0, 4)}</Text>
              </View>
              <View style={styles.texts}>
                <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
                <Text style={[styles.sub, { color: colors.textSecondary }]}>{`${item.sizeLabel} · ${formatFullDate(item.date)}`}</Text>
              </View>
            </View>
          );
        }}
      />
    ),
    links: (
      <FlatList
        {...glassScroll}
        data={links}
        keyExtractor={(l) => l.id}
        contentContainerStyle={[space, links.length === 0 ? styles.flexGrow : null]}
        ListEmptyComponent={<EmptyState icon="link-outline" title="No links yet" message="Links shared in this chat will appear here." />}
        renderItem={({ item }) => (
          <View style={styles.row} accessible accessibilityLabel={`${item.title}, ${item.url}`}>
            <View style={[styles.linkIcon, { backgroundColor: colorForId(item.url) }]}>
              <Text style={styles.linkLetter}>{item.title.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.texts}>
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
    ),
  };

  return (
    <TabPager
      tabs={TABS}
      initial={initialTab}
      fadeHeight={space.paddingTop + 8}
      renderHeader={(tabBar) => (
        <ScreenHeader title={title} subtitle="Shared Media">
          {tabBar}
        </ScreenHeader>
      )}
      renderPage={(tab) => pages[tab]}
    />
  );
}

const styles = StyleSheet.create({
  flexGrow: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', paddingLeft: 16 },
  fileIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  fileExt: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  linkIcon: { width: 48, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', marginTop: 12 },
  linkLetter: { color: '#FFFFFF', fontWeight: '700', fontSize: 22 },
  texts: { flex: 1, marginLeft: 14, paddingVertical: 12, paddingRight: 16 },
  name: { fontSize: 16, fontWeight: '500' },
  sub: { fontSize: 14, marginTop: 3 },
  urlLine: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 4 },
  url: { fontSize: 14, flex: 1 },
});
