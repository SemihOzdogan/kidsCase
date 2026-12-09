import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_ITEMS, type TabRoute } from '../../constants/tabs';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Text } from '../AppText';
import { TabIcon } from '../TabIcon';
import { createStyles } from './styles';

export type BottomNavProps = {
  active: TabRoute;
  onNavigate: (route: TabRoute) => void;
};

export function BottomNav({ active, onNavigate }: BottomNavProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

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
          const label = t(tab.labelKey);
          return (
            <Pressable
              key={tab.route}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              onPress={() => onNavigate(tab.route)}
              style={styles.navItem}
            >
              <TabIcon route={tab.route} selected={selected} />
              <Text style={[styles.navLabel, selected && styles.navSelected]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
