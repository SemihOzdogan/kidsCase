import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LoadingState } from '@/shared/components/LoadingState';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { RootNavigator } from '@/app/navigation/RootNavigator';
import { hydrateStores } from '@/shared/store';
import { AuthGate } from '@/auth';

export default function App() {
  const [ready, setReady] = useState(false);
  const { colors } = useAppTheme();
  const styles = useMemo(
    () =>
      StyleSheet.create({
        root: {
          flex: 1,
        },
        container: {
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.pageAlt,
        },
      }),
    [colors],
  );

  useEffect(() => {
    let cancelled = false;
    hydrateStores().finally(() => {
      if (!cancelled) {
        setReady(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!ready) {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SafeAreaProvider>
          <View style={styles.container}>
            <LoadingState />
          </View>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AuthGate>
          <RootNavigator />
        </AuthGate>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
