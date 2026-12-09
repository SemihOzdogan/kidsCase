import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { BottomNav } from '../../components/BottomNav';
import { ErrorState } from '../../components/ErrorState';
import { OperationsMenu } from '../../components/OperationsMenu';
import { ScenarioSwitcher } from '../../components/ScenarioSwitcher';
import type { OperationItem } from '../../constants/operations';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useServiceQuery } from '../../hooks/useServiceQuery';
import { navigateToTab } from '../../navigation/navigateToTab';
import type { KidsStackParamList } from '../../navigation/types';
import { getOperations, hasRegisteredChildren } from '../../services';
import { selectChildrenRevision, useChildrenStore } from '../../store';
import { HistorySkeleton } from './HistorySkeleton';
import { createStyles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'History'>;

export function History({ navigation }: Props) {
  const { i18n } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const childrenRevision = useChildrenStore(selectChildrenRevision);
  const [navigating, setNavigating] = useState(false);
  const { data, loading, error, reload } = useServiceQuery(async () => {
    const items = await getOperations();
    return { items };
  }, [childrenRevision, i18n.language]);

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
          <HistorySkeleton />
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
          listHeader={__DEV__ ? <ScenarioSwitcher /> : null}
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
