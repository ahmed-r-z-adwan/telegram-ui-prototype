import React from 'react';
import { StyleSheet, Text, type StyleProp, type TextStyle } from 'react-native';

interface Props {
  text: string;
  query: string;
  color: string;
  style?: StyleProp<TextStyle>;
}

/** Shows `text` with the part that matches `query` in colour (search results). */
export default function HighlightedText({ text, query, color, style }: Props) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) {
    return (
      <Text style={[style, styles.left]} numberOfLines={1}>
        {text}
      </Text>
    );
  }
  // Long messages start shortly before the match, so the match is visible.
  const from = at > 24 ? at - 16 : 0;
  return (
    <Text style={[style, styles.left]} numberOfLines={1}>
      {from > 0 ? '...' : ''}
      {text.slice(from, at)}
      <Text style={{ color }}>{text.slice(at, at + q.length)}</Text>
      {text.slice(at + q.length)}
    </Text>
  );
}

const styles = StyleSheet.create({ left: { textAlign: 'left' } });
