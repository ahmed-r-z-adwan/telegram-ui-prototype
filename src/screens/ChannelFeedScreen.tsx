// Screen 16 — Channel Feed
import React, { useEffect, useMemo } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ChannelPost from '../components/ChannelPost';
import ChatWallpaper from '../components/ChatWallpaper';
import DateSeparator from '../components/DateSeparator';
import EmptyState from '../components/EmptyState';
import MessageComposer from '../components/MessageComposer';
import ScreenHeader from '../components/ScreenHeader';
import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { getImage } from '../data/images';
import { useChatMenu } from '../hooks/useChatMenu';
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
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Channel" />
        <EmptyState icon="alert-circle-outline" title="Channel not found" />
      </View>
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

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={channel.title}
        subtitle={plural(channel.subscriberCount, 'subscriber', 'subscribers')}
        menu={menu}
        avatar={{ image: channel.avatar, id: channel.id }}
        onTitlePress={() => navigation.navigate('ChannelInfo', { conversationId: channel.id })}
      />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ChatWallpaper>
          <FlatList
            data={items}
            inverted
            keyExtractor={(i) => i.key}
            contentContainerStyle={styles.list}
            renderItem={({ item }) => {
              if (item.type === 'date') return <DateSeparator label={item.label} />;
              const media = item.post.mediaId ? data.media.find((m) => m.id === item.post.mediaId) : undefined;
              return (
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
                />
              );
            }}
          />
        </ChatWallpaper>
        {channel.isOwner ? (
          <MessageComposer
            key={channel.id}
            onSend={publish}
            onSendPhotos={(images) => images.forEach(publishPhoto)}
            initialText={data.drafts[channel.id]}
            onSaveDraft={(text) => dispatch({ type: 'SET_DRAFT', conversationId: channel.id, text })}
            placeholder="Broadcast"
          />
        ) : (
          // Subscribers cannot post; Telegram shows a Mute / Unmute bar instead.
          <Pressable
            onPress={() => dispatch({ type: 'TOGGLE_MUTE', conversationId: channel.id })}
            style={[styles.muteBar, { backgroundColor: colors.inputBackground, paddingBottom: insets.bottom }]}
            android_ripple={{ color: colors.ripple }}
            accessibilityRole="button"
          >
            <Text style={[styles.muteText, { color: colors.primary }]}>{channel.muted ? 'UNMUTE' : 'MUTE'}</Text>
          </Pressable>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingVertical: 8 },
  muteBar: { minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  muteText: { fontSize: 15, fontWeight: '500', letterSpacing: 0.5, paddingVertical: 15 },
});
