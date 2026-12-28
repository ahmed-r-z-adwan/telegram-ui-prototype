/**
 * Voice message: play button, waveform and time. Playback is simulated (no
 * sound): the progress moves along the waveform for the real duration.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { VoiceNote } from '../models/types';
import { formatDuration } from '../utils/voice';

interface Props {
  voice: VoiceNote;
  accent: string;
  /** Icon colour on the round play button. */
  onAccent: string;
  timeColor: string;
}

const TICK = 50;

export default function VoiceNoteView({ voice, accent, onAccent, timeColor }: Props) {
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const total = Math.max(1, voice.seconds);

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setElapsed((e) => Math.min(total, e + TICK / 1000)), TICK);
    return () => clearInterval(timer);
  }, [playing, total]);

  const finished = elapsed >= total;
  const isPlaying = playing && !finished;
  const toggle = () => {
    if (finished) setElapsed(0);
    setPlaying(!isPlaying);
  };
  // A finished message shows its full length again, ready to be replayed.
  const progress = finished ? 0 : elapsed / total;

  return (
    <View style={styles.row}>
      <Pressable
        onPress={toggle}
        style={[styles.button, { backgroundColor: accent }]}
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? 'Pause voice message' : 'Play voice message'}
        hitSlop={4}
      >
        <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color={onAccent} style={isPlaying ? null : styles.playIcon} />
      </Pressable>
      <View>
        <View style={styles.wave}>
          {voice.waveform.map((height, i) => (
            <View
              key={i}
              style={[
                styles.bar,
                { height: 3 + height * 19, backgroundColor: accent, opacity: i / voice.waveform.length < progress ? 1 : 0.4 },
              ]}
            />
          ))}
        </View>
        <Text style={[styles.time, { color: timeColor }]}>{formatDuration(isPlaying || progress > 0 ? elapsed : total)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4, paddingRight: 4 },
  button: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  playIcon: { marginLeft: 3 },
  wave: { flexDirection: 'row', alignItems: 'flex-end', height: 24, gap: 1.5 },
  bar: { width: 2.5, borderRadius: 1.5 },
  // The message time sits in the same line, on the right.
  time: { fontSize: 13, marginTop: 4, minWidth: 132 },
});
