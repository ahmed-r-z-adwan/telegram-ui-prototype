/**
 * Telegram-style dialogs that follow the theme and the accent colour.
 * Any screen calls `showDialog({ title, message, action, onConfirm })`.
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { useAppearance } from './AppearanceContext';

export interface DialogOptions {
  title: string;
  message: string;
  /** Label of the confirm button; without it the dialog only informs. */
  action?: string;
  danger?: boolean;
  onConfirm?: () => void;
}

const DialogContext = createContext<((options: DialogOptions) => void) | null>(null);

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const { colors } = useAppearance();
  const [dialog, setDialog] = useState<DialogOptions | null>(null);
  const close = useCallback(() => setDialog(null), []);
  const show = useMemo(() => (options: DialogOptions) => setDialog(options), []);

  const button = (label: string, color: string, onPress: () => void) => (
    <Pressable onPress={onPress} android_ripple={{ color: colors.ripple }} style={styles.button} accessibilityRole="button" accessibilityLabel={label}>
      <Text style={[styles.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );

  return (
    <DialogContext.Provider value={show}>
      {children}
      <Modal visible={dialog !== null} transparent animationType="none" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
        {dialog ? (
          <Animated.View entering={FadeIn.duration(130)} style={styles.dim}>
            <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close dialog" />
            <Animated.View entering={ZoomIn.duration(160)} style={[styles.card, { backgroundColor: colors.menu }]} accessibilityRole="alert">
              <Text style={[styles.title, { color: colors.text }]}>{dialog.title}</Text>
              <Text style={[styles.message, { color: colors.text }]}>{dialog.message}</Text>
              <View style={styles.buttons}>
                {dialog.action ? button('Cancel', colors.primary, close) : null}
                {button(dialog.action ?? 'OK', dialog.danger ? colors.danger : colors.primary, () => {
                  close();
                  dialog.onConfirm?.();
                })}
              </View>
            </Animated.View>
          </Animated.View>
        ) : null}
      </Modal>
    </DialogContext.Provider>
  );
}

export function useDialog(): (options: DialogOptions) => void {
  const show = useContext(DialogContext);
  if (!show) throw new Error('useDialog must be used inside DialogProvider');
  return show;
}

const styles = StyleSheet.create({
  dim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  card: { width: '100%', maxWidth: 356, borderRadius: 24, paddingTop: 20, paddingBottom: 8, boxShadow: '0px 6px 20px rgba(0,0,0,0.3)' },
  title: { fontSize: 19, fontWeight: '600', paddingHorizontal: 24 },
  message: { fontSize: 16, lineHeight: 22, paddingHorizontal: 24, marginTop: 10 },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: 4, paddingHorizontal: 12, marginTop: 14 },
  button: { height: 40, minWidth: 64, borderRadius: 20, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  buttonText: { fontSize: 15.5, fontWeight: '600' },
});
