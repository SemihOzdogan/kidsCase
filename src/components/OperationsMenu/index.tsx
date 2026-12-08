import React, { useMemo } from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { OperationItem, OperationKind } from '../../constants/operations';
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
          <Text style={styles.operationsHeading}>İşlemler</Text>
        </View>
      </SafeAreaView>
      <FlatList
        style={styles.operationsListView}
        data={items}
        keyExtractor={item => item.label}
        contentContainerStyle={styles.operationsList}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={listHeader ?? undefined}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => onSelect?.(item.kind as OperationKind)}
            style={styles.operationRow}
          >
            <OperationIcon kind={item.kind as OperationKind} />
            <Text style={styles.operationLabel}>{item.label}</Text>
            <View style={styles.operationSpacer} />
            {item.isNew ? (
              <View style={styles.newBadge}>
                <Text style={styles.newBadgeText}>Yeni</Text>
              </View>
            ) : null}
            <Text style={styles.operationChevron}>›</Text>
          </Pressable>
        )}
      />
    </>
  );
}
