import React, { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { OperationsMenu } from '../../components/OperationsMenu';
import { ScenarioSwitcher } from '../../components/ScenarioSwitcher';
import { useChildrenStoreVersion } from '../../hooks/useChildrenStoreVersion';
import { useRefreshOnFocus } from '../../hooks/useRefreshOnFocus';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getOperations, hasRegisteredChildren } from '../../services';
import type { OperationItem } from '../../constants/operations';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'History'>;

export function History({ navigation }: Props) {
  const storeVersion = useChildrenStoreVersion();
  const [navigating, setNavigating] = useState(false);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [items, hasChildren] = await Promise.all([
      getOperations(),
      hasRegisteredChildren(),
    ]);
    return { items: items as OperationItem[], hasChildren };
  }, [storeVersion]);
  useRefreshOnFocus(reload);

  async function openFamily() {
    if (navigating) {
      return;
    }
    setNavigating(true);
    try {
      const hasChildren = await hasRegisteredChildren();
      navigation.navigate(hasChildren ? 'FamilyList' : 'Onboarding');
    } finally {
      setNavigating(false);
    }
  }

  if (loading || error || !data) {
    return (
      <View style={styles.operationsPage}>
        {loading ? (
          <LoadingState />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
        <BottomNav
          active="History"
          onNavigate={route => navigation.navigate(route)}
        />
      </View>
    );
  }

  return (
    <View style={styles.operationsPage}>
      <View style={styles.operationsBody}>
        <OperationsMenu
          items={data.items}
          listHeader={<ScenarioSwitcher />}
          onSelect={kind => {
            if (kind === 'family') {
              void openFamily();
            }
          }}
        />
        <BottomNav
          active="History"
          onNavigate={route => navigation.navigate(route)}
        />
      </View>
    </View>
  );
}
