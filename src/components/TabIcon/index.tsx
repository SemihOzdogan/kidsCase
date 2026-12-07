import React from 'react';
import { Image, View } from 'react-native';
import type { TabRoute } from '../../constants/tabs';
import { colors } from '../../theme';
import { styles } from './styles';

const accountTabIcons = {
  active: require('../../assets/icons/bottomtab/activeAccount.png'),
  inactive: require('../../assets/icons/bottomtab/passiveAccount.png'),
};
const cardsTabIcon = require('../../assets/icons/bottomtab/cards.png');
const transactionTabIcons = {
  active: require('../../assets/icons/bottomtab/activeTransactions.png'),
  inactive: require('../../assets/icons/bottomtab/passiveTransactions.png'),
};

/** Asset iç doluluğu farklı; görsel boyutu eşitlemek için scale */
const VISUAL_SCALE: Record<TabRoute, number> = {
  Home: 1.18,
  Cards: 1.18,
  History: 1,
};

type TabIconProps = {
  route: TabRoute;
  selected: boolean;
};

export function TabIcon({ route, selected }: TabIconProps) {
  const color = selected ? colors.navActive : colors.navInactive;
  const scale = VISUAL_SCALE[route];

  let source = selected
    ? transactionTabIcons.active
    : transactionTabIcons.inactive;
  let tintColor: string | undefined;

  if (route === 'Home') {
    source = selected ? accountTabIcons.active : accountTabIcons.inactive;
  } else if (route === 'Cards') {
    source = cardsTabIcon;
    tintColor = color;
  }

  return (
    <View style={styles.tabIconSlot}>
      <Image
        source={source}
        style={[
          styles.tabIcon,
          tintColor ? { tintColor } : null,
          scale !== 1 ? { transform: [{ scale }] } : null,
        ]}
        resizeMode="contain"
      />
    </View>
  );
}
