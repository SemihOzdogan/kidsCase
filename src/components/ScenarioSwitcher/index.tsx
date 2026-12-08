import React from 'react';
import { Pressable, View } from 'react-native';
import { useChildrenStoreVersion } from '../../hooks/useChildrenStoreVersion';
import {
  getFamilyScenarioSync,
  setFamilyScenario,
} from '../../services/childrenStore';
import type { FamilyScenario } from '../../services/types';
import { Text } from '../AppText';
import { styles } from './styles';

const OPTIONS: { id: FamilyScenario; label: string }[] = [
  { id: 'NO_CHILDREN', label: 'Çocuk yok' },
  { id: 'WITH_CHILDREN', label: 'Çocuk var' },
];

/**
 * Demo control to switch family mock scenarios without editing JSON.
 */
export function ScenarioSwitcher() {
  useChildrenStoreVersion();
  const active = getFamilyScenarioSync();

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Demo senaryo</Text>
      <View style={styles.row}>
        {OPTIONS.map(option => {
          const selected = active === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => setFamilyScenario(option.id)}
              style={[styles.chip, selected && styles.chipActive]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
