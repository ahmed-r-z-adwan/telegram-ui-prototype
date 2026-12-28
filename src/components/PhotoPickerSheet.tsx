/** Attachment sheet: pick one or more of the bundled demo pictures to send. */
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import { getImage, SAMPLE_PHOTOS } from '../data/images';
import BottomSheet from './BottomSheet';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Image keys in the order they were selected. */
  onSend: (images: string[]) => void;
}

const GAP = 4;

export default function PhotoPickerSheet({ visible, onClose, onSend }: Props) {
  const { colors } = useAppearance();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState<string[]>([]);
  const size = (width - GAP * 4) / 3;

  const toggle = (key: string) =>
    setSelected((s) => (s.includes(key) ? s.filter((k) => k !== key) : [...s, key]));

  const close = () => {
    setSelected([]);
    onClose();
  };

  return (
    <BottomSheet visible={visible} title="Gallery" onClose={close}>
      <FlatList
        data={SAMPLE_PHOTOS}
        keyExtractor={(key) => key}
        numColumns={3}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const order = selected.indexOf(item);
          const active = order >= 0;
          return (
            <Pressable
              onPress={() => toggle(item)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: active }}
              accessibilityLabel={`Photo ${item}`}
              style={{ width: size, height: size, backgroundColor: colors.sectionBackground }}
            >
              <Image source={getImage(item)} resizeMethod="resize" fadeDuration={0} style={[styles.image, active ? styles.imageActive : null]} />
              <View style={[styles.check, active ? { backgroundColor: colors.primary, borderColor: colors.primary } : null]}>
                {active ? <Text style={styles.checkText}>{order + 1}</Text> : null}
              </View>
            </Pressable>
          );
        }}
      />
      {selected.length > 0 ? (
        <Animated.View entering={ZoomIn.duration(160)} exiting={ZoomOut.duration(120)} style={[styles.sendWrap, { bottom: insets.bottom + 16 }]}>
          <Pressable
            onPress={() => {
              onSend(selected);
              close();
            }}
            style={[styles.send, { backgroundColor: colors.button }]}
            accessibilityRole="button"
            accessibilityLabel={`Send ${selected.length} ${selected.length === 1 ? 'photo' : 'photos'}`}
          >
            <Ionicons name="send" size={24} color="#FFFFFF" style={styles.sendIcon} />
          </Pressable>
          <View style={[styles.count, { backgroundColor: colors.badge, borderColor: colors.background }]}>
            <Text style={styles.checkText}>{selected.length}</Text>
          </View>
        </Animated.View>
      ) : null}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  list: { padding: GAP, paddingBottom: 96, gap: GAP },
  column: { gap: GAP },
  image: { width: '100%', height: '100%', borderRadius: 6 },
  imageActive: { transform: [{ scale: 0.84 }] },
  check: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(0,0,0,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: '#FFFFFF', fontSize: 13, fontWeight: '500' },
  sendWrap: { position: 'absolute', right: 16 },
  send: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  sendIcon: { marginLeft: 3 },
  count: { position: 'absolute', right: -3, bottom: -3, minWidth: 25, height: 25, borderRadius: 13, borderWidth: 2, alignItems: 'center', justifyContent: 'center', elevation: 5 },
});
