import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { LoadingState } from '../../components/LoadingState';
import { OperationsMenu } from '../../components/OperationsMenu';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import type { KidsStackParamList } from '../../navigation/types';
import { getOperations, hasRegisteredChildren } from '../../services';
import type { OperationItem } from '../../constants/operations';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'History'>;

export function History({ navigation }: Props) {
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const [items, hasChildren] = await Promise.all([
      getOperations(),
      hasRegisteredChildren(),
    ]);
    return { items: items as OperationItem[], hasChildren };
  }, []);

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
          onSelect={kind => {
            if (kind === 'family') {
              navigation.navigate(
                data.hasChildren ? 'FamilyList' : 'Onboarding',
              );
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
