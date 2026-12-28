// Screen 16 — Channel Feed
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { LayoutAnimationConfig } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ChannelPost from '../components/ChannelPost';
import ChatFrame from '../components/ChatFrame';
import DateSeparator from '../components/DateSeparator';
import EmptyState from '../components/EmptyState';
import ForwardSheet from '../components/ForwardSheet';
import { Glass, GlassScreen } from '../components/Glass';
import MessageComposer from '../components/MessageComposer';
import ScalePressable from '../components/ScalePressable';
import ScreenHeader, { GlassButton } from '../components/ScreenHeader';
import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useChatSimulator } from '../context/ChatSimulatorContext';
import { getImage } from '../data/images';
import { useChatMenu } from '../hooks/useChatMenu';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import { useGlassScroll } from '../hooks/useGlassScroll';
import type { ChannelPost as Post } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { formatDayLabel, isSameDay, plural } from '../utils/format';
import { measurePressed } from '../utils/measure';
import { findConversation, postsFor } from '../utils/selectors';

type Item = { type: 'date'; key: string; label: string } | { type: 'post'; key: string; post: Post };

export default function ChannelFeedScreen({ navigation, route }: ScreenProps<'ChannelFeed'>) {
  const { conversationId } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const channel = findConversation(data, conversationId);
  const menu = useChatMenu(channel);
  const { send } = useChatSimulator();
  const { openConversation } = useConversationNavigation();
  const [sharing, setSharing] = useState<Post | null>(null);
  const { ref: listRef } = useGlassScroll<FlatList<Item>>();

  useEffect(() => {
    dispatch({ type: 'MARK_CONVERSATION_READ', conversationId });
  }, [conversationId, dispatch]);

  const items = useMemo<Item[]>(() => {
    const posts = postsFor(data, conversationId);
    const list: Item[] = [];
    posts.forEach((p, i) => {
      if (i === 0 || !isSameDay(posts[i - 1].date, p.date)) {
        list.push({ type: 'date', key: `d-${p.id}`, label: formatDayLabel(p.date) });
      }
      list.push({ type: 'post', key: p.id, post: p });
    });
    return list.reverse();
  }, [data, conversationId]);

  if (!channel || channel.kind !== 'channel') {
    return (
      <GlassScreen background={colors.background} header={<ScreenHeader title="Channel" />}>
        <EmptyState icon="alert-circle-outline" title="Channel not found" />
      </GlassScreen>
    );
  }

  const publish = (text: string) =>
    dispatch({ type: 'ADD_POST', channelId: channel.id, id: makeId('p'), text, date: timestamp() });
  const publishPhoto = (image: string) =>
    dispatch({
      type: 'ADD_POST',
      channelId: channel.id,
      id: makeId('p'),
      text: '',
      date: timestamp(),
      photo: { mediaId: makeId('md'), image },
    });

  // The round arrow beside a post forwards it to another chat.
  const share = (post: Post, targetId: string) => {
    const options = { forwardedFrom: channel.title };
    const media = post.mediaId ? data.media.find((m) => m.id === post.mediaId) : undefined;
    if (media) send(targetId, { kind: 'photo', image: media.image, caption: post.text }, options);
    else send(targetId, { kind: 'text', text: post.text }, options);
    openConversation(targetId);
  };

  return (
    <>
      <ChatFrame
        header={
          <ScreenHeader
            title={channel.title}
            subtitle={plural(channel.subscriberCount, 'subscriber', 'subscribers')}
            menu={menu}
            avatar={{ image: channel.avatar, id: channel.id }}
            onTitlePress={() => navigation.navigate('ChannelInfo', { conversationId: channel.id })}
          />
        }
        dock={
          channel.isOwner ? (
            <MessageComposer
              key={channel.id}
              onSend={publish}
              onSendPhotos={(images) => images.forEach(publishPhoto)}
              initialText={data.drafts[channel.id]}
              onSaveDraft={(text) => dispatch({ type: 'SET_DRAFT', conversationId: channel.id, text })}
              placeholder="Broadcast"
            />
          ) : (
            // Subscribers cannot post; Telegram shows a Mute / Unmute pill instead.
            <View style={[styles.dock, { paddingBottom: insets.bottom + 7 }]}>
              <GlassButton icon="search" label="Search" size={44} tone="chat" color={colors.composerIcon} onPress={() => navigation.navigate('Search')} />
              <ScalePressable
                onPress={() => dispatch({ type: 'TOGGLE_MUTE', conversationId: channel.id })}
                depth={0.03}
                style={styles.flex}
                accessibilityLabel={channel.muted ? 'Unmute' : 'Mute'}
              >
                <Glass radius={22} tone="chat" style={styles.mute}>
                  <Text style={[styles.muteText, { color: colors.headerText }]}>{channel.muted ? 'Unmute' : 'Mute'}</Text>
                </Glass>
              </ScalePressable>
              <GlassButton
                icon="images-outline"
                label="Shared media"
                size={44}
                tone="chat"
                color={colors.composerIcon}
                onPress={() => navigation.navigate('SharedMedia', { conversationId: channel.id })}
              />
            </View>
          )
        }
      >
        {(space) => (
          <FlatList
            ref={listRef}
            data={items}
            inverted
            keyExtractor={(i) => i.key}
            contentContainerStyle={{ paddingTop: space.bottom + 4, paddingBottom: space.top + 8 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              if (item.type === 'date') return <DateSeparator label={item.label} />;
              const media = item.post.mediaId ? data.media.find((m) => m.id === item.post.mediaId) : undefined;
              return (
                <LayoutAnimationConfig skipEntering>
                  <ChannelPost
                    post={item.post}
                    channelTitle={channel.title}
                    image={media ? getImage(media.image) : undefined}
                    onImagePress={
                      media
                        ? (e) =>
                            measurePressed(e, (origin) =>
                              navigation.navigate('MediaViewer', { conversationId: channel.id, mediaId: media.id, origin }),
                            )
                        : undefined
                    }
                    onReact={(emoji) => dispatch({ type: 'TOGGLE_REACTION', postId: item.post.id, emoji })}
                    onShare={() => setSharing(item.post)}
                  />
                </LayoutAnimationConfig>
              );
            }}
          />
        )}
      </ChatFrame>
      <ForwardSheet visible={sharing !== null} onClose={() => setSharing(null)} onSelect={(targetId) => sharing && share(sharing, targetId)} />
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dock: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 7, paddingTop: 4, gap: 9 },
  mute: { height: 44, alignItems: 'center', justifyContent: 'center' },
  muteText: { fontSize: 16, fontWeight: '600' },
});
