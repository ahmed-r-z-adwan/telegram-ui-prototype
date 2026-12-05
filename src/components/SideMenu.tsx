/**
 * Telegram Android's navigation drawer: user header plus menu items.
 * Every item performs a real action (no dead buttons).
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { fullName } from '../utils/selectors';
import Avatar from './Avatar';

export interface MenuItem {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  items: MenuItem[];
}

export default function SideMenu({ visible, onClose, items }: Props) {
  const { colors, settings, setTheme } = useAppearance();
  const { data } = useAppData();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const menuWidth = Math.min(width * 0.82, 320);
  const [slide] = useState(() => new Animated.Value(-menuWidth));

  useEffect(() => {
    if (visible) {
      slide.setValue(-menuWidth);
      Animated.timing(slide, { toValue: 0, duration: 220, useNativeDriver: true }).start();
    }
  }, [visible, menuWidth, slide]);

  const name = fullName(data.me);
  const dark = settings.theme === 'dark';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[styles.menu, { width: menuWidth, backgroundColor: colors.background, transform: [{ translateX: slide }] }]}>
          <View style={[styles.header, { backgroundColor: colors.header, paddingTop: insets.top + 16 }]}>
            <View style={styles.headerTop}>
              <Avatar image={data.me.avatar} id="me" name={name} size={64} />
              <Pressable
                onPress={() => setTheme(dark ? 'light' : 'dark')}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                <Ionicons name={dark ? 'sunny' : 'moon'} size={24} color={colors.headerText} />
              </Pressable>
            </View>
            <Text style={[styles.name, { color: colors.headerText }]}>{name}</Text>
            <Text style={[styles.phone, { color: colors.headerSubtext }]}>{data.session.phone || data.me.phone}</Text>
          </View>
          {items.map((item) => (
            <Pressable
              key={item.label}
              onPress={() => {
                onClose();
                item.onPress();
              }}
              android_ripple={{ color: colors.ripple }}
              style={styles.item}
              accessibilityRole="button"
            >
              <Ionicons name={item.icon} size={24} color={colors.textSecondary} style={styles.itemIcon} />
              <Text style={[styles.itemText, { color: colors.text }]}>{item.label}</Text>
            </Pressable>
          ))}
        </Animated.View>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close menu" />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.45)' },
  menu: { height: '100%', elevation: 16 },
  backdrop: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 14 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  name: { fontSize: 16, fontWeight: '500', marginTop: 16 },
  phone: { fontSize: 14, marginTop: 2 },
  item: { flexDirection: 'row', alignItems: 'center', height: 50, paddingHorizontal: 20 },
  itemIcon: { marginRight: 28 },
  itemText: { fontSize: 16 },
});
