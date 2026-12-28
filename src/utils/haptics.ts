import * as Haptics from 'expo-haptics';

/** Short tick for small confirmations: reply threshold, selection. */
export function hapticTick(): void {
  Haptics.selectionAsync().catch(() => undefined);
}

/** Slightly stronger feedback when a menu opens or recording starts. */
export function hapticImpact(): void {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
}
