import React, { useMemo } from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { OperationItem, OperationKind } from '../../constants/operations';
import { resolveOperationLabel } from '../../content/resolve';
import { useAppTheme } from '../../hooks/useAppTheme';
import { Text } from '../AppText';
import { OperationIcon } from '../OperationIcon';
import { createStyles } from './styles';

type OperationsMenuProps = {
  items: OperationItem[];
  onSelect?: (kind: OperationKind) => void;
  listHeader?: React.ReactElement | null;
};

export function OperationsMenu({
  items,
  onSelect,
  listHeader,
}: OperationsMenuProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <>
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={styles.operationsHeaderSafe}
      >
        <StatusBar barStyle="light-content" />
        <View style={styles.operationsHeader}>
          <Text style={styles.operationsHeading}>{t('operations.title')}</Text>
        </View>
      </SafeAreaView>
      <FlatList
        style={styles.operationsListView}
        data={items}
        keyExtractor={item => item.kind}
        contentContainerStyle={styles.operationsList}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={listHeader ?? undefined}
        renderItem={({ item }) => {
          const label = item.label ?? resolveOperationLabel(item.kind, t);
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => onSelect?.(item.kind as OperationKind)}
              style={styles.operationRow}
            >
              <OperationIcon kind={item.kind as OperationKind} />
              <Text style={styles.operationLabel}>{label}</Text>
              <View style={styles.operationSpacer} />
              {item.isNew ? (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>
                    {t('operations.newBadge')}
                  </Text>
                </View>
              ) : null}
              <Text style={styles.operationChevron}>›</Text>
            </Pressable>
          );
        }}
      />
    </>
  );
}
