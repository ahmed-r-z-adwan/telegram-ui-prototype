import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { PopupItem } from '../components/PopupMenu';
import { useAppData } from '../context/AppDataContext';
import { useDialog } from '../context/DialogContext';
import type { Conversation } from '../models/types';
import type { RootStackParamList } from '../navigation/types';
import { conversationTitle } from '../utils/selectors';

/** What removing a conversation is called, depending on its kind. */
export function removeLabel(conversation: Conversation): string {
  if (conversation.kind === 'group') return 'Leave Group';
  if (conversation.kind === 'channel') return 'Leave Channel';
  return 'Delete Chat';
}

/** Entries of the "⋮" menu in the header of a chat, group or channel. */
export function useChatMenu(conversation: Conversation | undefined): PopupItem[] {
  const { data, dispatch } = useAppData();
  const showDialog = useDialog();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  if (!conversation) return [];

  const { id } = conversation;
  const title = conversationTitle(data, conversation);
  const confirm = (heading: string, message: string, action: string, onConfirm: () => void) =>
    showDialog({ title: heading, message, action, danger: true, onConfirm });

  const items: PopupItem[] = [
    {
      icon: conversation.muted ? 'volume-high-outline' : 'volume-mute-outline',
      label: conversation.muted ? 'Unmute' : 'Mute',
      onPress: () => dispatch({ type: 'TOGGLE_MUTE', conversationId: id }),
    },
  ];
  if (conversation.kind !== 'channel') {
    items.push({
      icon: 'mci:broom',
      label: 'Clear History',
      onPress: () =>
        confirm('Clear history', `Delete all messages in “${title}”?`, 'Clear', () =>
          dispatch({ type: 'CLEAR_HISTORY', conversationId: id }),
        ),
    });
  }
  const remove = removeLabel(conversation);
  items.push({
    icon: conversation.kind === 'private' ? 'trash-outline' : 'exit-outline',
    label: remove,
    danger: true,
    onPress: () =>
      confirm(remove, `Remove “${title}” from your chats?`, remove.split(' ')[0], () => {
        navigation.popToTop();
        dispatch({ type: 'DELETE_CONVERSATIONS', ids: [id] });
      }),
  });
  return items;
}
