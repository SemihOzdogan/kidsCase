import React from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomNav } from '../../components/BottomNav';
import { OperationsMenu } from '../../components/OperationsMenu';
import { hasRegisteredChildren } from '../../mock-data/family';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'History'>;

export function History({ navigation }: Props) {
  return (
    <View style={styles.operationsPage}>
      <View style={styles.operationsBody}>
        <OperationsMenu
          onSelect={kind => {
            if (kind === 'family') {
              navigation.navigate(
                hasRegisteredChildren() ? 'FamilyList' : 'Onboarding',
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

