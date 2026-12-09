import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { useAppTheme } from '../../hooks/useAppTheme';
import {
  selectFamilyScenario,
  useChildrenStore,
} from '../../store';
import type { FamilyScenario } from '../../services/types';
import { Text } from '../AppText';
import { createStyles } from './styles';

const OPTIONS: { id: FamilyScenario; label: string }[] = [
  { id: 'NO_CHILDREN', label: 'Çocuk yok' },
  { id: 'WITH_CHILDREN', label: 'Çocuk var' },
];

/** Dev-only control to preview empty vs seeded family states. */
export function ScenarioSwitcher() {
  if (!__DEV__) {
    return null;
  }

  return <ScenarioSwitcherInner />;
}

function ScenarioSwitcherInner() {
  const { colors } = useAppTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const active = useChildrenStore(selectFamilyScenario);
  const setFamilyScenario = useChildrenStore(s => s.setFamilyScenario);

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
