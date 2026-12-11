import React from 'react';
import {
  createBottomTabNavigator,
  type BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { BottomNav } from '@/shared/components/BottomNav';
import { Cards } from '@/domains/cards';
import { History } from '@/domains/transactions';
import { Home } from '@/domains/wallet';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

/** Render prop — must return JSX so BottomNav mounts as a real component (hooks). */
function renderMainTabBar(props: BottomTabBarProps) {
  return <BottomNav {...props} />;
}

export function MainTabsNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={renderMainTabBar}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Cards" component={Cards} />
      <Tab.Screen name="History" component={History} />
    </Tab.Navigator>
  );
}
