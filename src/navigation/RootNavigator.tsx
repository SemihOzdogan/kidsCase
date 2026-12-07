import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, useNavigation } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackHeaderLeftProps,
} from '@react-navigation/native-stack';
import { BackButton } from '../components/BackButton';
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
import { Permissions } from '../screens/Permissions';
import { Transactions } from '../screens/Transactions';
import { colors, fonts } from '../theme';
import type { KidsStackParamList } from './types';

const Stack = createNativeStackNavigator<KidsStackParamList>();

function StackHeaderLeft({ canGoBack }: NativeStackHeaderLeftProps) {
  const navigation = useNavigation();

  return canGoBack ? (
    <BackButton onPress={() => navigation.goBack()} />
  ) : null;
}

export function RootNavigator() {
  return (
    <>
      <StatusBar barStyle="dark-content" />
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerTitleAlign: 'center',
            headerShadowVisible: false,
            headerBackButtonDisplayMode: 'minimal',
            headerLeftBackgroundVisible: false,
            headerRightBackgroundVisible: false,
            headerTintColor: colors.ink,
            headerStyle: { backgroundColor: colors.white },
            headerTitleStyle: {
              fontFamily: fonts.semiBold,
              fontSize: 17,
              color: colors.ink,
            },
            headerLeft: StackHeaderLeft,
          }}
        >
          <Stack.Screen
            name="Home"
            component={Home}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Cards"
            component={Cards}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="History"
            component={History}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Transactions"
            component={Transactions}
            options={{ title: 'Hesap Hareketleri' }}
          />
          <Stack.Screen
            name="Detail"
            component={Detail}
            options={{ title: 'İşlem Detayı' }}
          />
          <Stack.Screen
            name="Notifications"
            component={Notifications}
            options={{ title: 'Bildirimler' }}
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
            name="ChildDetail"
            component={ChildDetail}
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
