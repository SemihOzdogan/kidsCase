import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_ITEMS } from '@/shared/constants/tabs';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { Text } from '@/shared/components/AppText';
import { TabIcon } from '@/shared/components/TabIcon';
import { createStyles } from './styles';
import type { BottomNavProps } from './types';
export type { BottomNavProps } from './types';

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
