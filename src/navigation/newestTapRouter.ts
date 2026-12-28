/**
 * "The newest tap wins." While one screen is still opening, a quick second tap
 * can reach the screen below it. Without a rule both screens would open, or an
 * old action would open its screen after the user has already gone back.
 *
 *  - a new tap on the screen below replaces the screen that was opening;
 *  - the same tap twice opens the screen once;
 *  - an action from a screen that is already closed is dropped;
 *  - nothing opens while the app is in the background;
 *  - "go back" closes the screen that asked for it, not the one on top.
 */
import type { NavigationAction, Router, StackNavigationState } from '@react-navigation/native';

import type { RootStackParamList } from './types';

type State = StackNavigationState<RootStackParamList>;

export function newestTapRouter(isInBackground: () => boolean) {
  return <Action extends NavigationAction>(original: Router<State, Action>): Partial<Router<State, Action>> => ({
    getStateForAction(state, action, options) {
      if (!action.source) return original.getStateForAction(state, action, options);

      // The sender is a screen of this stack, or one of the tabs inside "Main".
      // Keys look like "ChatList-x7f3", and tab names are unknown to this stack.
      const isTab = !state.routeNames.some((name) => action.source?.startsWith(`${name}-`));
      const from = state.routes.findIndex((route) => (isTab ? route.name === 'Main' : route.key === action.source));
      if (from < 0) return state;

      const opens = action.type === 'NAVIGATE' || action.type === 'PUSH';
      if (opens && isInBackground()) return state;
      if (from === state.index) return original.getStateForAction(state, action, options);

      // From here on the sender is covered by another screen.
      if (opens) {
        const { name, params } = action.payload as { name: string; params?: object };
        const above = state.routes[from + 1];
        if (above.name === name && JSON.stringify(above.params ?? {}) === JSON.stringify(params ?? {})) return state;
        return original.getStateForAction({ ...state, index: from, routes: state.routes.slice(0, from + 1) }, action, options);
      }
      if (action.type === 'GO_BACK' && state.routes[from].key === action.source) {
        return original.getStateForAction(state, { ...action, target: state.key }, options);
      }
      return original.getStateForAction(state, action, options);
    },
  });
}
