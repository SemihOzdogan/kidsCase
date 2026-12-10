import React, { useMemo } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackHeaderLeftProps,
} from '@react-navigation/native-stack';
import { BackButton } from '../components/BackButton';
import { useAppTheme } from '../hooks/useAppTheme';
import { AddChild } from '../screens/AddChild';
import { Cards } from '../screens/Cards';
import { ChildDetail } from '../screens/ChildDetail';
import { ChildTransactions } from '../screens/ChildTransactions';
import { Detail } from '../screens/Detail';
import { FamilyList } from '../screens/FamilyList';
import { History } from '../screens/History';
import { Home } from '../screens/Home';
import { Notifications } from '../screens/Notifications';
import { Onboarding } from '../screens/Onboarding';
import { ParentDetail } from '../screens/ParentDetail';
import { Permissions } from '../screens/Permissions';
import { RemovedMembers } from '../screens/RemovedMembers';
import { Transactions } from '../screens/Transactions';
import { fonts } from '../theme';
import type { KidsStackParamList } from './types';

const Stack = createNativeStackNavigator<KidsStackParamList>();

function StackHeaderLeft({ canGoBack }: NativeStackHeaderLeftProps) {
  const navigation = useNavigation();

  return canGoBack ? (
    <BackButton onPress={() => navigation.goBack()} />
  ) : null;
}

export function RootNavigator() {
  const { colors, isDark } = useAppTheme();
  const screenOptions = useMemo(
    () => ({
      headerTitleAlign: 'center' as const,
      headerShadowVisible: false,
      headerBackButtonDisplayMode: 'minimal' as const,
      headerLeftBackgroundVisible: false,
      headerRightBackgroundVisible: false,
      headerTintColor: colors.textPrimary,
      headerStyle: { backgroundColor: colors.white },
      contentStyle: { backgroundColor: colors.pageAlt },
      headerTitleStyle: {
        fontFamily: fonts.semiBold,
        fontSize: 17,
        color: colors.textPrimary,
      },
      headerLeft: StackHeaderLeft,
    }),
    [colors],
  );

  return (
    <>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={screenOptions}
        >
          <Stack.Screen
            name="Home"
            component={Home}
            options={{
              headerShown: false,
              gestureEnabled: false,
              animation: 'none',
              fullScreenGestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="Cards"
            component={Cards}
            options={{
              headerShown: false,
              gestureEnabled: false,
              animation: 'none',
              fullScreenGestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="History"
            component={History}
            options={{
              headerShown: false,
              gestureEnabled: false,
              animation: 'none',
              fullScreenGestureEnabled: false,
            }}
          />
          <Stack.Screen
            name="Transactions"
            component={Transactions}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Detail"
            component={Detail}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Notifications"
            component={Notifications}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Onboarding"
            component={Onboarding}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="FamilyList"
            component={FamilyList}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="AddChild"
            component={AddChild}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="RemovedMembers"
            component={RemovedMembers}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChildDetail"
            component={ChildDetail}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ParentDetail"
            component={ParentDetail}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ChildTransactions"
            component={ChildTransactions}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Permissions"
            component={Permissions}
            options={{ headerShown: false }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}
