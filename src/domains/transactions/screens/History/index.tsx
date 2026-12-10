import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BottomNav } from '@/shared/components/BottomNav';
import { ErrorState } from '@/shared/components/ErrorState';
import { OperationsMenu } from '@/domains/wallet/components/OperationsMenu';
import { useAppTheme } from '@/shared/hooks/useAppTheme';
import { useServiceQuery } from '@/shared/hooks/useServiceQuery';
import { navigateToTab } from '@/app/navigation/navigateToTab';
import { getOperations, hasRegisteredChildren } from '@/shared/services';
import { selectChildrenRevision, useChildrenStore } from '@/shared/store';
import { HistorySkeleton } from './HistorySkeleton';
import { createStyles } from './styles';
import type { HistoryScreenProps } from './types';

export function History({ navigation }: HistoryScreenProps) {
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
