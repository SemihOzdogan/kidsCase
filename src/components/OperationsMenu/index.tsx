import React from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { OperationItem, OperationKind } from '../../constants/operations';
import { Text } from '../AppText';
import { OperationIcon } from '../OperationIcon';
import { styles } from './styles';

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
        ListHeaderComponent={listHeader ?? null}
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
