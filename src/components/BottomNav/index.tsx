import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_ITEMS, type TabRoute } from '../../constants/tabs';
import { Text } from '../AppText';
import { TabIcon } from '../TabIcon';
import { styles } from './styles';

export type BottomNavProps = {
  active: TabRoute;
  onNavigate: (route: TabRoute) => void;
};

export function BottomNav({ active, onNavigate }: BottomNavProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.dock} pointerEvents="box-none">
      <View
        style={[
          styles.bottomNav,
          { paddingBottom: Math.max(insets.bottom, 10) },
        ]}
      >
        {TAB_ITEMS.map(tab => {
          const selected = active === tab.route;
          return (
            <Pressable
              key={tab.route}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={tab.label}
              onPress={() => onNavigate(tab.route)}
              style={styles.navItem}
            >
              <TabIcon route={tab.route} selected={selected} />
              <Text style={[styles.navLabel, selected && styles.navSelected]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
