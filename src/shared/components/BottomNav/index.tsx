import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { TabRoute } from '@/shared/constants/tabs';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Text } from '@/shared/components/AppText';
import { TabIcon } from '@/shared/components/TabIcon';
import { createStyles } from './styles';
import type { BottomNavProps } from './types';
export type { BottomNavProps } from './types';

function isTabRoute(name: string): name is TabRoute {
  return name === 'Home' || name === 'Cards' || name === 'History';
}

export function BottomNav({ state, navigation }: BottomNavProps) {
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
        {state.routes.map((route, index) => {
          if (!isTabRoute(route.name)) {
            return null;
          }
          const selected = state.index === index;
          const labelKey =
            route.name === 'Home'
              ? 'tabs.home'
              : route.name === 'Cards'
                ? 'tabs.cards'
                : 'tabs.history';
          const label = t(labelKey);

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!selected && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={styles.navItem}
            >
              <TabIcon route={route.name} selected={selected} />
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
