import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import type { StyleProp, TextStyle } from 'react-native';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];
type CommunityName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

/**
 * Two icon sets behind one name: plain names are Ionicons, names that start
 * with "mci:" are Material Community Icons (closer to Telegram for pins,
 * microphones and paper clips).
 */
export type IconName = IoniconName | `mci:${CommunityName}`;

interface Props {
  name: IconName;
  size: number;
  color: string;
  style?: StyleProp<TextStyle>;
}

export default function Icon({ name, ...rest }: Props) {
  if (name.startsWith('mci:')) {
    return <MaterialCommunityIcons name={name.slice(4) as CommunityName} {...rest} />;
  }
  return <Ionicons name={name as IoniconName} {...rest} />;
}
