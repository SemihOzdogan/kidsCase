import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  formatAmount,
  formatDay,
  transactions,
} from '../../../transactions';
import { BottomNav } from '../../components/BottomNav';
import { Text } from '../../components/AppText';
import type { KidsStackParamList } from '../../navigation/types';
import { styles } from './styles';

type Props = NativeStackScreenProps<KidsStackParamList, 'Transactions'>;

const types = ['Tümü', 'Para girişi', 'Harcama'] as const;
type Kind = (typeof types)[number];
const days = [...new Set(transactions.map(item => item.day))].sort().reverse();

export function Transactions({ navigation }: Props) {
  const [kind, setKind] = useState<Kind>('Tümü');
  const [day, setDay] = useState('');
  const [picker, setPicker] = useState<'kind' | 'day' | null>(null);
  const [draft, setDraft] = useState('');

  const visible = transactions.filter(
    item =>
      (!day || item.day === day) &&
      (kind === 'Tümü' ||
        (kind === 'Harcama' ? item.amountInKurus < 0 : item.amountInKurus > 0)),
  );

  function openPicker(field: 'kind' | 'day') {
    setDraft(field === 'day' ? day : kind);
    setPicker(field);
  }

  function apply() {
    if (picker === 'day') {
      setDay(draft);
    } else {
      setKind(types.find(value => value === draft) ?? 'Tümü');
    }
    setPicker(null);
  }

  return (
    <View style={styles.page}>
      <SafeAreaView edges={['left', 'right', 'top']} style={styles.body}>
        <View style={styles.filters}>
          <Pressable
            accessibilityRole="button"
            onPress={() => openPicker('kind')}
            style={styles.field}
          >
            <Text style={styles.label}>İşlem türü</Text>
            <Text style={styles.value}>{kind} ⌄</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => openPicker('day')}
            style={styles.field}
          >
            <Text style={styles.label}>Tarih</Text>
            <Text style={styles.value}>
              {day ? formatDay(day) : 'Tüm tarihler'} ⌄
            </Text>
          </Pressable>
        </View>
        <FlatList
          data={visible}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              style={styles.row}
              onPress={() =>
                navigation.navigate('Detail', { transactionId: item.id })
              }
            >
              <View style={styles.icon}>
                <Text style={styles.iconText}>
                  {item.amountInKurus > 0 ? '↙' : '↗'}
                </Text>
              </View>
              <View style={styles.description}>
                <Text style={styles.value}>{item.title}</Text>
                <Text style={styles.label}>{formatDay(item.day)}</Text>
              </View>
              <Text
                style={[styles.amount, item.amountInKurus > 0 && styles.credit]}
              >
                {formatAmount(item.amountInKurus)}
              </Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={styles.card}>
              <Text style={styles.value}>Bu filtrelerle işlem bulunamadı.</Text>
              <Pressable
                accessibilityRole="button"
                style={styles.button}
                onPress={() => {
                  setKind('Tümü');
                  setDay('');
                }}
              >
                <Text style={styles.buttonText}>Filtreleri temizle</Text>
              </Pressable>
            </View>
          }
        />
      </SafeAreaView>
      <BottomNav
        active="History"
        onNavigate={route => navigation.navigate(route)}
      />
      <Modal
        transparent
        visible={picker !== null}
        animationType="fade"
        onRequestClose={() => setPicker(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.card} accessibilityViewIsModal>
            <Text accessibilityRole="header" style={styles.heading}>
              {picker === 'day' ? 'Tarih' : 'İşlem türü'}
            </Text>
            <ScrollView bounces={false}>
              {(picker === 'day' ? ['', ...days] : types).map(option => (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: draft === option }}
                  style={styles.option}
                  onPress={() => setDraft(option)}
                >
                  <Text style={styles.value}>
                    {picker === 'day'
                      ? option
                        ? formatDay(option)
                        : 'Tüm tarihler'
                      : option}
                  </Text>
                  <Text style={styles.credit}>
                    {draft === option ? '●' : '○'}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable
              accessibilityRole="button"
              style={styles.button}
              onPress={apply}
            >
              <Text style={styles.buttonText}>Uygula</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={styles.cancel}
              onPress={() => setPicker(null)}
            >
              <Text style={styles.value}>Vazgeç</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

