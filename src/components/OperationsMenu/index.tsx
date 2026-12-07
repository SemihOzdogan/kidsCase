import React from 'react';
import { FlatList, Pressable, StatusBar, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  OPERATION_ITEMS,
  type OperationKind,
} from '../../constants/operations';
import { Text } from '../AppText';
import { OperationIcon } from '../OperationIcon';
import { styles } from './styles';

type OperationsMenuProps = {
  onSelect?: (kind: OperationKind) => void;
};

export function OperationsMenu({ onSelect }: OperationsMenuProps) {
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
        data={OPERATION_ITEMS}
        keyExtractor={item => item.label}
        contentContainerStyle={styles.operationsList}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.label}
            onPress={() => onSelect?.(item.kind)}
            style={styles.operationRow}
          >
            <OperationIcon kind={item.kind} />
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

