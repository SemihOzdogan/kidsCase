import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StatusBar,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import childrenMock from '../../mock-data/children.json';
import { Text } from '../../components/AppText';
import { Avatar } from '../../components/Avatar';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenHeader } from '../../components/ScreenHeader';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'AddChild'>;
type Candidate = (typeof childrenMock.availableToAddChildren)[number];

export function AddChild({ navigation }: Props) {
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [result, setResult] = useState<Candidate | null>(null);

  function confirm() {
    if (!selected) {
      return;
    }
    setResult(selected);
  }

  function closeModal() {
    const modal = result?.expectedModal;
    setResult(null);
    if (modal?.type === 'SUCCESS') {
      navigation.navigate('FamilyList');
    }
  }

  return (
    <View style={styles.page}>
      <StatusBar barStyle="dark-content" />
      <ScreenHeader title="Çocuk Ekle" onBack={() => navigation.goBack()} />
      <Text style={styles.lead}>
        Eklemek istediğiniz çocuğu seçin. Sonuç senaryosu mock veri üzerinden
        simüle edilir.
      </Text>
      <FlatList
        data={childrenMock.availableToAddChildren}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const active = selected?.id === item.id;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              onPress={() => setSelected(item)}
              style={[styles.card, active && styles.cardActive]}
            >
              <Avatar name={item.fullName} />
              <View style={styles.copy}>
                <Text style={styles.name}>{item.fullName}</Text>
                <Text style={styles.meta}>
                  {item.age} yaş · {item.maskedIdentityNumber}
                </Text>
              </View>
              <Text style={styles.radio}>{active ? '●' : '○'}</Text>
            </Pressable>
          );
        }}
      />
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <PrimaryButton
          label="Devam Et"
          disabled={!selected}
          onPress={confirm}
        />
      </SafeAreaView>

      <Modal
        transparent
        visible={result !== null}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <View
              style={[
                styles.modalIcon,
                result?.expectedModal.type === 'SUCCESS'
                  ? styles.successIcon
                  : styles.errorIcon,
              ]}
            >
              <Text style={styles.modalIconText}>
                {result?.expectedModal.type === 'SUCCESS' ? '✓' : '!'}
              </Text>
            </View>
            <Text style={styles.modalTitle}>
              {result?.expectedModal.title}
            </Text>
            <Text style={styles.modalMessage}>
              {result?.expectedModal.message}
            </Text>
            {'errorCode' in (result?.expectedModal ?? {}) && (
              <Text style={styles.errorCode}>
                {(result?.expectedModal as { errorCode?: string }).errorCode}
              </Text>
            )}
            <PrimaryButton
              label={result?.expectedModal.primaryButtonText ?? 'Tamam'}
              onPress={closeModal}
            />
            {result?.expectedModal.secondaryButtonText && (
              <Pressable
                accessibilityRole="button"
                onPress={closeModal}
                style={styles.secondary}
              >
                <Text style={styles.secondaryText}>
                  {result.expectedModal.secondaryButtonText}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

