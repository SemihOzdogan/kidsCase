import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { OperationsMenu } from '../../components/OperationsMenu';
import { ScenarioSwitcher } from '../../components/ScenarioSwitcher';
import type { OperationItem } from '../../constants/operations';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import { navigateToTab } from '../../navigation/navigateToTab';
import type { KidsStackParamList } from '../../navigation/types';
import { getOperations, hasRegisteredChildren } from '../../services';
import { selectChildrenRevision, useChildrenStore } from '../../store';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'History'>;

export function History({ navigation }: Props) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const [navigating, setNavigating] = useState(false);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [items, hasChildren] = await Promise.all([
      getOperations(),
      hasRegisteredChildren(),
    ]);
    return { items: items as OperationItem[], hasChildren };
  }, [childrenRevision]);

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

  if ((loading && !data) || (error && !data)) {
    return (
      <View style={styles.operationsPage}>
        {loading ? (
          <LoadingState style={styles.operationsLoading} />
        ) : (
          <ErrorState error={error} onRetry={reload} />
        )}
        <BottomNav
          active="History"
          onNavigate={route => navigateToTab(navigation, route)}
        />
      </View>
    );
  }

  if (!data) {
    return null;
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
          onNavigate={route => navigateToTab(navigation, route)}
        />
      </View>
    </View>
  );
}
