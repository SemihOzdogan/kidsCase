import React from 'react';
import { View } from 'react-native';
import type { OperationKind } from '../../constants/operations';
import { Text } from '../AppText';
import { styles } from './styles';

type OperationIconProps = {
  kind: OperationKind;
};

export function OperationIcon({ kind }: OperationIconProps) {
  if (kind === 'western') {
    return (
      <View style={styles.westernIcon}>
        <Text style={styles.westernIconText}>W</Text>
      </View>
    );
  }
  if (kind === 'fast') {
    return (
      <View style={styles.fastIcon}>
        <Text style={styles.fastIconText}>fast</Text>
      </View>
    );
  }
  if (kind === 'family') {
    return (
      <View style={styles.familyIcon}>
        <View style={[styles.familyHead, styles.familyHeadLeft]} />
        <View style={[styles.familyHead, styles.familyHeadCenter]} />
        <View style={[styles.familyHead, styles.familyHeadRight]} />
        <View style={[styles.familyBody, styles.familyBodyLeft]} />
        <View style={[styles.familyBody, styles.familyBodyCenter]} />
        <View style={[styles.familyBody, styles.familyBodyRight]} />
      </View>
    );
  }
  if (kind === 'qr') {
    return (
      <View style={styles.qrIcon}>
        <View style={styles.qrCenter} />
      </View>
    );
  }
  if (kind === 'faq') {
    return (
      <View style={styles.faqIcon}>
        <Text style={styles.faqIconText}>?</Text>
      </View>
    );
  }

  const symbol =
    kind === 'plus' ? '+' : kind === 'send' ? '↑' : kind === 'request' ? '↓' : '−';

  return <Text style={styles.operationSymbol}>{symbol}</Text>;
}

