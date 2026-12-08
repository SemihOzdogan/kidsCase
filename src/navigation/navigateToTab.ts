import type { NavigationProp, ParamListBase } from '@react-navigation/native';
import { CommonActions } from '@react-navigation/native';
import type { TabRoute } from '../constants/tabs';

/** Switch bottom-tab roots without stacking (fixes iOS swipe + Android back). */
export function navigateToTab(
  navigation: NavigationProp<ParamListBase>,
  route: TabRoute,
) {
  navigation.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: route }],
    }),
  );
}
