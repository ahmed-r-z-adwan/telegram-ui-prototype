/**
 * Maps image keys stored in data (strings, so they can be persisted)
 * to bundled image modules. React Native's require() must be static.
 */
import type { ImageSourcePropType } from 'react-native';

const images: Record<string, ImageSourcePropType> = {
  // avatars
  me: require('../../assets/avatars/me.jpg'),
  emma: require('../../assets/avatars/emma.jpg'),
  liam: require('../../assets/avatars/liam.jpg'),
  sofia: require('../../assets/avatars/sofia.jpg'),
  noah: require('../../assets/avatars/noah.jpg'),
  mia: require('../../assets/avatars/mia.jpg'),
  omar: require('../../assets/avatars/omar.jpg'),
  lina: require('../../assets/avatars/lina.jpg'),
  daniel: require('../../assets/avatars/daniel.jpg'),
  study_group: require('../../assets/avatars/study_group.jpg'),
  dev_team: require('../../assets/avatars/dev_team.jpg'),
  football_club: require('../../assets/avatars/football_club.jpg'),
  campus_news: require('../../assets/avatars/campus_news.jpg'),
  photo_daily: require('../../assets/avatars/photo_daily.jpg'),
  green_tips: require('../../assets/avatars/green_tips.jpg'),
  // shared media
  sunset: require('../../assets/media/sunset.jpg'),
  mountains: require('../../assets/media/mountains.jpg'),
  city: require('../../assets/media/city.jpg'),
  forest: require('../../assets/media/forest.jpg'),
  desert: require('../../assets/media/desert.jpg'),
  coffee: require('../../assets/media/coffee.jpg'),
  whiteboard: require('../../assets/media/whiteboard.jpg'),
  beach: require('../../assets/media/beach.jpg'),
  flowers: require('../../assets/media/flowers.jpg'),
  notes: require('../../assets/media/notes.jpg'),
};

/** Pictures offered by the attachment sheet. */
export const SAMPLE_PHOTOS = ['sunset', 'mountains', 'city', 'forest', 'desert', 'coffee', 'beach', 'flowers', 'whiteboard', 'notes'];

export const wallpapers = {
  light: require('../../assets/wallpaper_light.jpg') as ImageSourcePropType,
  dark: require('../../assets/wallpaper_dark.jpg') as ImageSourcePropType,
};

export const logo: ImageSourcePropType = require('../../assets/icons/logo.png');

export function getImage(key?: string): ImageSourcePropType | undefined {
  return key ? images[key] : undefined;
}
