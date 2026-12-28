import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import { CARD_MARGIN, CARD_RADIUS } from './SettingsRow';

/**
 * One row of a long list that looks like a single rounded card: the first and
 * the last row bring the round corners, so the list can stay virtualised.
 */
export default function CardRow({ first, last, children }: { first?: boolean; last?: boolean; children: React.ReactNode }) {
  const { colors } = useAppearance();
  return <View style={[styles.row, { backgroundColor: colors.background }, first ? styles.first : null, last ? styles.last : null]}>{children}</View>;
}

const styles = StyleSheet.create({
  row: { marginHorizontal: CARD_MARGIN, overflow: 'hidden' },
  // Without children these two still have the height of a round corner.
  first: { minHeight: 10, borderTopLeftRadius: CARD_RADIUS, borderTopRightRadius: CARD_RADIUS, paddingTop: 8 },
  last: { minHeight: 10, borderBottomLeftRadius: CARD_RADIUS, borderBottomRightRadius: CARD_RADIUS, paddingBottom: 8 },
});
